import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../hooks/use-auth";

type Form = { email: string; password: string; givenName: string; familyName: string };
type ConfirmForm = { code: string };

export function SignUpForm() {
  const { signUp, confirmSignUp, isLoading, error } = useAuth();
  const [step, setStep] = useState<"signup" | "confirm" | "done">("signup");
  const [email, setEmail] = useState<string>("");

  // form para registro
  const { register, handleSubmit, formState: { errors } } = useForm<Form>();

  // form para confirmación
  const { 
    register: registerConfirm, 
    handleSubmit: handleConfirm, 
    formState: { errors: confirmErrors }, 
    reset: resetConfirm,
  } = useForm<ConfirmForm>({
    defaultValues: { code: "" },
  });

  // acción: registrarse
  const onSubmit = async (data: Form) => {
    const fullName = `${data.givenName} ${data.familyName}`;
    try {
      await signUp(data.email, data.password, fullName);
      setEmail(data.email);
      setStep("confirm");
      resetConfirm();
    } catch {}
  };

  // acción: confirmar cuenta
  const onConfirm = async (data: ConfirmForm) => {
    try {
      await confirmSignUp(email, data.code);
      setStep("done");
    } catch {}
  };

  if (step === "done") {
    return (
      <div className="p-6 text-center space-y-4">
        <p className="text-green-700">
          ✅ ¡Cuenta confirmada! Ahora ya puedes iniciar sesión.
        </p>
        <Button className="w-full" type="button" onClick={() => window.location.reload()}>
          Ir al login
        </Button>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <form className="flex flex-col gap-4" onSubmit={handleConfirm(onConfirm)}>
        {error && <div className="text-red-600 text-center">{error}</div>}

        <p className="text-sm text-gray-700 text-center">
          Hemos enviado un código de verificación a <strong>{email}</strong>.  
          Ingresa el código para activar tu cuenta.
        </p>

        <div className="grid gap-2">
          <Label>Código de confirmación</Label>
          <Input {...registerConfirm("code", { required: "El código es obligatorio" })} />
          {confirmErrors.code && <span className="text-sm text-red-600">{confirmErrors.code.message}</span>}
        </div>

        <Button className="w-full mt-4" type="submit" disabled={isLoading}>
          Confirmar cuenta
        </Button>
      </form>
    );
  }

  // paso inicial: registro
  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      {error && <div className="text-red-600 text-center">{error}</div>}

      <div className="grid gap-2">
        <Label>Nombre</Label>
        <Input {...register("givenName", { required: "El nombre es obligatorio" })} />
        {errors.givenName && <span className="text-sm text-red-600">{errors.givenName.message}</span>}
      </div>

      <div className="grid gap-2">
        <Label>Apellido</Label>
        <Input {...register("familyName", { required: "El apellido es obligatorio" })} />
        {errors.familyName && <span className="text-sm text-red-600">{errors.familyName.message}</span>}
      </div>

      <div className="grid gap-2">
        <Label>Email</Label>
        <Input type="email" {...register("email", { required: "El correo es obligatorio" })} />
        {errors.email && <span className="text-sm text-red-600">{errors.email.message}</span>}
      </div>

      <div className="grid gap-2">
        <Label>Contraseña</Label>
        <Input type="password" {...register("password", { required: "La contraseña es obligatoria" })} />
        {errors.password && <span className="text-sm text-red-600">{errors.password.message}</span>}
      </div>

      <Button className="w-full mt-4" type="submit" disabled={isLoading}>
        Registrarse
      </Button>
    </form>
  );
}