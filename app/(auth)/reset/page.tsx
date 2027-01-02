import { ResetForm } from "@/components/auth/ResetForm";
import { T } from "@/components/i18n/T";

export const metadata = {
  title: "Set a new password",
};

export default function ResetPage() {
  return (
    <div>
      <h1 className="text-title text-ink leading-tight mb-2">
        <T k="ui.setANewPassword" />
      </h1>
      <p className="font-serif text-ui text-quiet mb-7">
        <T k="ui.chooseSomethingYouLlRemember" />
      </p>
      <ResetForm />
    </div>
  );
}
