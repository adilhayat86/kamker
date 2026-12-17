import { PageNavigation } from "@/components/page-navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  alternates: { canonical: "/account-deletion" },
  title: "Delete Your Kamker Account | Kamker",
  description: "How to request deletion of your Kamker account and the data linked to it.",
};

const supportEmail = process.env.NEXT_PUBLIC_KAMKER_SUPPORT_EMAIL?.trim() || "adilhayatkamker@gmail.com";
const mailSubject = encodeURIComponent("Kamker account deletion request");

export default function AccountDeletionPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl">
        <PageNavigation />
        <Card className="mt-6 bg-white shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm font-semibold uppercase tracking-normal text-primary">
              Account deletion
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-normal">Delete your Kamker account</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              This page explains how to delete an account you created in the Kamker app or on kamker.com, and what happens to your data. Kamker is published by adil hayat.
            </p>

            <div className="mt-5 grid gap-4 text-sm leading-6 text-muted-foreground">
              <h2 className="text-lg font-semibold text-foreground">How to request deletion</h2>
              <ol className="list-decimal space-y-2 pl-5">
                <li>
                  Email Kamker support at{" "}
                  <a href={`mailto:${supportEmail}?subject=${mailSubject}`} className="break-all font-semibold text-primary underline">
                    {supportEmail}
                  </a>{" "}
                  with the subject &quot;Kamker account deletion request&quot;.
                </li>
                <li>
                  Send it from the email address on your account, or include the phone number you registered with and your public profile link if you have one.
                </li>
                <li>
                  We may ask you to confirm that you own the account. Do not send your password, CNIC images or payment details.
                </li>
                <li>
                  Once ownership is confirmed, we delete the account and reply to confirm.
                </li>
              </ol>
              <Button asChild className="h-12 w-full sm:w-auto">
                <a href={`mailto:${supportEmail}?subject=${mailSubject}`}>Email a deletion request</a>
              </Button>

              <h2 className="text-lg font-semibold text-foreground">Data that is deleted</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>Your login details and account record.</li>
                <li>Your worker or company profile, including name, photos, category, city, rates, availability and description.</li>
                <li>Contact details stored on your account, and requirements you submitted.</li>
              </ul>
              <p>Your public profile is removed from Kamker as soon as the account is deleted. Search engines may keep showing cached copies until they refresh their results.</p>

              <h2 className="text-lg font-semibold text-foreground">Data that may be kept</h2>
              <p>
                We may keep limited records where we need them for legal, fraud-prevention or payment purposes, such as records of paid packages or proof reviews and reports made about your profile. These are kept only as long as needed for those purposes and are not shown publicly.
              </p>

              <h2 className="text-lg font-semibold text-foreground">Only want to remove some data?</h2>
              <p>
                Workers can edit or remove public profile details from their account at any time. You can also email support to remove specific information without deleting the whole account. See our{" "}
                <a href="/privacy" className="font-semibold text-primary underline">Privacy Policy</a> for more.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
