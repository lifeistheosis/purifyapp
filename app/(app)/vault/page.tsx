import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { VaultPage } from "@/components/usersVault/VaultPage";

/** A page of the reader's own, as the journal is: nothing here for a search engine. */
export const metadata = {
  title: "Your Vault",
  description: "Everything you have earned, read and kept in Purify, in one place of your own: your badges, the books you read to the end, your days.",
  robots: { index: false, follow: false },
};

/*
 * The users' Vault (update notes, N86; components/usersVault/VaultPage.tsx says what it is). It is drawn in the browser
 * alone: what stands in it is this reader's, and the page a server could make knows none of it.
 */
export default function UsersVaultPage() {
  return (
    <>
      <MobileTopBar titleKey="vaultNew.title" back backFallback="/account" revealTitleOn="vault-title" />
      <section className="px-5 pb-12 pt-5 md:px-8 md:py-14">
        <div className="mx-auto w-full max-w-[960px]">
          <VaultPage />
        </div>
      </section>
    </>
  );
}
