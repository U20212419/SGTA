import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../hooks/use-auth";

type Form = { email: string; code: string };

export function ConfirmSignUpForm() {
  const { confirmSignUp, isLoading, error } = useAuth();
  const { register, handleSubmit, formState: { errors }} = useForm<Form>();
  const [confirmed, setConfirmed] = useState(false);

  const onSubmit = async (data: Form) => {
    try {
      await confirmSignUp(data.email, data.code);
      setConfirmed(true);
    } catch {}
  };

  if (confirmed) {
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

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      {error && <div className="text-red-600 text-center">{error}</div>}

      <div className="grid gap-2">
        <Label>Email</Label>
        <Input type="email" {...register("email", { required: "El correo es obligatorio" })} />
        {errors.email && <span className="text-sm text-red-600">{errors.email.message}</span>}
      </div>

      <div className="grid gap-2">
        <Label>Código de confirmación</Label>
        <Input {...register("code", { required: "El código es obligatorio" })} />
        {errors.code && <span className="text-sm text-red-600">{errors.code.message}</span>}
      </div>

      <Button className="w-full mt-4" type="submit" disabled={isLoading}>
        Confirmar cuenta
      </Button>
    </form>
  );
}