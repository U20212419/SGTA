package pucp.edu.pe.sgta.controller;


import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import pucp.edu.pe.sgta.dto.GoogleResponse.GoogleTokenResponse;
import pucp.edu.pe.sgta.repository.UsuarioRepository;
import pucp.edu.pe.sgta.service.inter.UsuarioService;

import java.io.IOException;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
public class OAuthController {
    private static final Logger LOGGER = LoggerFactory.getLogger(OAuthController.class);
    private static final String DEFAULT_REDIRECT_PATH = "/dashboard";
    private static final String GOOGLE_ACCESS_TOKEN_SESSION_ATTRIBUTE = "googleAccessToken";
    @Value("${google.client.id}")
    private String clientId;

    @Value("${google.client.secret}")
    private String clientSecret;

    @Value("${google.redirect.uri}")
    private String redirectUri;

    @Value("${google.token.uri}")
    private String tokenUri;

    @Value("${redirect.back}")
    private String redirectBack;
    private final UsuarioService usuarioService;
    private final UsuarioRepository usuarioRepository;
    private final JwtDecoder jwtDecoder;
    private final ObjectMapper objectMapper;

    public OAuthController(UsuarioService usuarioService,
                           UsuarioRepository usuarioRepository,
                           JwtDecoder jwtDecoder,
                           ObjectMapper objectMapper) {
        this.usuarioService = usuarioService;
        this.usuarioRepository = usuarioRepository;
        this.jwtDecoder = jwtDecoder;
        this.objectMapper = objectMapper;
    }

    @Transactional
    @GetMapping("/oauth2/callback")
    public ResponseEntity<?> handleGoogleCallback(@RequestParam("code") String code,
                                                  @RequestParam(value = "state", required = false) String state,
                                                  HttpServletRequest request) {
        Map<String, String> stateData;
        try {
            stateData = parseState(state);
        } catch (IllegalArgumentException ex) {
            LOGGER.warn("Google OAuth callback rejected: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Parámetro state inválido");
        } catch (IOException ex) {
            LOGGER.error("No se pudo leer el parámetro state de OAuth", ex);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("No fue posible leer el parámetro state");
        }

        String idCognitoToken = stateData.get("cognitoId");
        if (!StringUtils.hasText(idCognitoToken)) {
            LOGGER.warn("Google OAuth callback sin token de identidad");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token de identidad no encontrado");
        }

        Jwt cognitoJwt;
        try {
            cognitoJwt = jwtDecoder.decode(idCognitoToken);
        } catch (JwtException ex) {
            LOGGER.warn("Token de identidad inválido en callback de Google", ex);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token de identidad inválido");
        }

        String cognitoSub = cognitoJwt.getSubject();
        if (!StringUtils.hasText(cognitoSub)) {
            LOGGER.warn("Token de identidad recibido sin subject");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token de identidad inválido");
        }

        Integer usuarioId;
        try {
            usuarioId = usuarioService.findByCognitoId(cognitoSub).getId();
        } catch (NoSuchElementException ex) {
            LOGGER.warn("No existe usuario asociado al sub {}", cognitoSub);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Usuario no registrado en la plataforma");
        }

        RestTemplate restTemplate = new RestTemplate();

        MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
        params.add("code", code);
        params.add("client_id", clientId);
        params.add("client_secret", clientSecret);
        params.add("redirect_uri", redirectUri);
        params.add("grant_type", "authorization_code");

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        HttpEntity<MultiValueMap<String, String>> tokenRequest = new HttpEntity<>(params, headers);

        ResponseEntity<GoogleTokenResponse> tokenResponse;
        try {
            tokenResponse = restTemplate.exchange(
                    tokenUri,
                    org.springframework.http.HttpMethod.POST,
                    tokenRequest,
                    GoogleTokenResponse.class
            );
        } catch (Exception ex) {
            LOGGER.error("Error al intercambiar código de Google por tokens", ex);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body("Error al obtener token de Google");
        }

        GoogleTokenResponse token = tokenResponse.getBody();
        if (token == null || !StringUtils.hasText(token.getAccessToken())) {
            LOGGER.error("Google no devolvió un access token válido");
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body("Google no devolvió credenciales válidas");
        }

        if (StringUtils.hasText(token.getRefreshToken())) {
            usuarioRepository.setRefreshToken(usuarioId, token.getRefreshToken());
        }

        HttpSession session = request.getSession(true);
        session.setAttribute(GOOGLE_ACCESS_TOKEN_SESSION_ATTRIBUTE, token.getAccessToken());

        URI finalRedirect = buildRedirectUri(stateData.get("path"));
        return ResponseEntity.status(HttpStatus.FOUND).location(finalRedirect).build();
    }

    private Map<String, String> parseState(String state) throws IOException {
        if (!StringUtils.hasText(state)) {
            throw new IllegalArgumentException("state ausente en callback");
        }

        String decodedState = URLDecoder.decode(state, StandardCharsets.UTF_8);
        return objectMapper.readValue(decodedState, new TypeReference<Map<String, String>>() {
        });
    }

    private URI buildRedirectUri(String requestedPath) {
        String sanitizedBase = StringUtils.hasText(redirectBack)
                ? StringUtils.trimTrailingCharacter(redirectBack, '/')
                : "";

        String safePath = (StringUtils.hasText(requestedPath) && requestedPath.startsWith("/"))
                ? requestedPath
                : DEFAULT_REDIRECT_PATH;

        return URI.create(sanitizedBase + safePath);
    }
}
