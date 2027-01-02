import { SignUpForm } from "@/components/auth/SignUpForm";
import { T } from "@/components/i18n/T";
import { LegalLink } from "@/components/legal/LegalLink";

export const metadata = {
  title: "Create an account",
  description: "Create a Purify account to keep the days you have prayed and the names you carry on every device.",
};

export default function SignUpPage() {
  return (
    <div>
      <h1 className="text-title text-ink leading-tight mb-2">
        <T k="ui.createAnAccount" />
      </h1>
      <p className="font-serif text-ui text-quiet mb-7">
        <T k="signup.lead" />
      </p>
      <SignUpForm />
      <p className="mt-6 font-sans text-caption text-quiet leading-[1.6]">
        <T k="ui.byCreatingAnAccountYou" />{" "}
        <LegalLink doc="terms" className="text-quiet underline underline-offset-2 decoration-quiet hover:text-ink">
          <T k="ui.termsOfService" />
        </LegalLink>{" "}
        <T k="ui.andThe" />{" "}
        <LegalLink doc="privacy" className="text-quiet underline underline-offset-2 decoration-quiet hover:text-ink">
          <T k="ui.privacyPolicy" />
        </LegalLink>
        .
      </p>
    </div>
  );
}
