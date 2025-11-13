package pucp.edu.pe.sgta.dto;
import lombok.*;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevisionComiteDto {
    private Integer id;
    private String photoUrl;
    private String name;
    private OffsetDateTime registerDateTime;
    private String comment;
    //private Integer totalPages;
}
