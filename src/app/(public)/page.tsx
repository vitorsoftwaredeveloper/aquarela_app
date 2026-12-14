import {
  Acompanhar,
  AuthRedirect,
  HeroRotina,
  Pricing,
  SiteFooter,
  TopBar,
  Visita,
} from "@/features/landing";

export const revalidate = 300;

export default function LandingPage() {
  return (
    <div className="rotina">
      <AuthRedirect />
      <TopBar />
      <main>
        <HeroRotina />
        <Acompanhar />
        <Pricing />
        <Visita />
      </main>
      <SiteFooter />
    </div>
  );
}
