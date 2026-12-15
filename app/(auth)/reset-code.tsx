import { ConfirmEmailScreen } from "@/components/ui/auth/confirmEmail/ConfirmEmailScreen";

const ResetCode = () => {
  return (
    <ConfirmEmailScreen variant="reset" nextRoute="/(auth)/forgot-password" />
  );
};

export default ResetCode;
