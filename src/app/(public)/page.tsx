"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  Microscope,
  Heart,
  Calendar,
  MessageSquareText,
  Camera,
  ArrowRight,
  ArrowUpRight,
  Beaker,
  Trophy,
  Users,
  Target,
  Lightbulb,
  Route,
  ClipboardCheck,
} from "lucide-react";
import { useContent } from "@/lib/use-content";

type HomeUpdate = {
  id: string | number;
  title: string;
  description: string;
  date?: string;
  createdAt?: string;
  photos?: string[];
};

type HomePhoto = {
  id: string | number;
  title: string;
  description: string;
  photos: string[];
};

function formatUpdateDate(update: { date?: string; createdAt?: string }): string {
  const raw = update.date || update.createdAt || "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function HomePage() {
  const { getContent, loaded } = useContent();
  const [mounted, setMounted] = useState(false);
  const [latestUpdate, setLatestUpdate] = useState<HomeUpdate | null>(null);
  const [featuredPhoto, setFeaturedPhoto] = useState<HomePhoto | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    fetch("/api/updates")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setLatestUpdate({ ...data[0], photos: data[0].photos || [] });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/photos")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const withPhotos = data.filter((p: { photos?: string[] }) => p.photos && p.photos.length > 0);
          if (withPhotos.length > 0) {
            const random = withPhotos[Math.floor(Math.random() * withPhotos.length)];
            setFeaturedPhoto({ ...random, photos: random.photos || [] });
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className={mounted ? "animate-in" : "opacity-0"}>
      {/* Celebration Banner — turned on/off with the switch in Admin → Pages */}
      {getContent("home.banner.enabled", "1") === "1" &&
        getContent("home.banner.title", "See you at Nationals West at Curtin University!") && (
        <section className="relative overflow-hidden border-b">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 via-blue-500 to-emerald-500" />
          <div className="absolute inset-0 bg-grid opacity-20" />
          <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="max-w-3xl mx-auto text-center">
              <p className="font-bold text-white text-base sm:text-lg">
                {getContent("home.banner.title", "See you at Nationals West at Curtin University!")}
              </p>
              {getContent("home.banner.desc", "We've qualified for Nationals West — let's go, Billistic Beaniez!") && (
                <p className="text-sm text-white/85 mt-0.5">
                  {getContent("home.banner.desc", "We've qualified for Nationals West — let's go, Billistic Beaniez!")}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-50 via-blue-50/40 to-emerald-50 dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-emerald-950/20" />
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute inset-0">
          <div className="absolute -top-32 left-1/4 h-[600px] w-[600px] rounded-full bg-cyan-200/25 dark:bg-cyan-500/8 blur-3xl" />
          <div className="absolute -bottom-32 right-1/4 h-[600px] w-[600px] rounded-full bg-emerald-200/25 dark:bg-emerald-500/8 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-blue-200/15 dark:bg-blue-500/5 blur-3xl" />
        </div>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-12 left-12 h-20 w-20 border border-cyan-300/20 dark:border-cyan-700/20 rounded-2xl rotate-12" />
          <div className="absolute top-24 right-16 h-14 w-14 border border-emerald-300/20 dark:border-emerald-700/20 rounded-full" />
          <div className="absolute bottom-16 left-1/3 h-10 w-10 border border-blue-300/20 dark:border-blue-700/20 rounded-lg -rotate-6" />
          <div className="absolute bottom-28 right-1/3 h-16 w-16 border border-purple-300/15 dark:border-purple-700/15 rounded-2xl rotate-45" />
        </div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 lg:py-36">
          <div className="max-w-4xl mx-auto text-center">
            {/* Logo */}
            <div className="mb-8">
              {getContent("site.logo", "") ? (
                <img
                  src={getContent("site.logo", "")}
                  alt="Billistic Beaniez FIRST LEGO League robotics team logo"
                  className="h-40 w-40 sm:h-48 sm:w-48 md:h-56 md:w-56 lg:h-64 lg:w-64 rounded-3xl object-contain mx-auto drop-shadow-2xl"
                  style={{ transform: `rotate(${getContent("site.logo.rotate", "0")}deg)` }}
                />
              ) : loaded ? (
                <div className="inline-flex items-center justify-center h-40 w-40 sm:h-48 sm:w-48 md:h-56 md:w-56 lg:h-64 lg:w-64 rounded-3xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-white shadow-2xl shadow-cyan-500/30">
                  <Beaker className="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28" />
                </div>
              ) : (
                <div className="inline-flex h-40 w-40 sm:h-48 sm:w-48 md:h-56 md:w-56 lg:h-64 lg:w-64 rounded-3xl bg-muted animate-pulse mx-auto" />
              )}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-6xl font-extrabold mb-6 leading-[0.95] text-balance tracking-tight">
              {getContent("home.hero.title", "BILLISTIC BEANIEZ")}
            </h1>

            <p className="text-lg sm:text-lg md:text-2xl font-semibold text-foreground mb-4 text-balance">
              {getContent("home.hero.subtitle", "Team #3818 | Perth, WA, Australia")}
            </p>

            <p className="text-base sm:text-lg text-foreground max-w-2xl mx-auto mb-10 leading-relaxed text-balance">
              {getContent("home.hero.description", "We are a student robotics team competing in FIRST LEGO League, combining engineering, programming, research and innovation to tackle real world challenges.")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/innovation-project">
                <Button
                  size="lg"
                  className="gap-2 px-8 py-6 text-base shadow-lg shadow-cyan-500/15 hover:shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Microscope className="h-5 w-5" />
                  EXPLORE OUR PROJECT
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/robot">
                <Button size="lg" variant="outline" className="gap-2 px-8 py-6 text-base transition-all hover:scale-[1.02] active:scale-[0.98]">
                  <Bot className="h-5 w-5" />
                  MEET OUR ROBOT
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="py-20 sm:py-24 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                <Users className="h-3 w-3" />
                About Us
              </Badge>
              <h2 className="text-4xl sm:text-5xl font-bold mb-4">
                {getContent("home.about.title", "About Billistic Beaniez")}
              </h2>
              <p className="text-foreground text-base max-w-3xl mx-auto leading-relaxed">
                {getContent("home.about.desc", "Billistic Beaniez is FIRST LEGO League Team #3818, based in Perth, Western Australia. We are a group of passionate students who love robotics, engineering, and solving real world problems through STEM. Our team combines creativity, technical skills, and teamwork to compete in FLL robotics competitions and develop innovative solutions to challenges that matter. Through FIRST LEGO League, we learn to design, build, and program autonomous robots while researching real world issues and presenting our ideas to judges and the community. Every season, we work together to improve our robot, refine our Innovation Project, and grow as engineers, researchers, and teammates.")}
              </p>
            </div>

            {/* Mission */}
            <div className="bg-muted/30 rounded-2xl p-8 md:p-12 text-center">
              <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                <Lightbulb className="h-3 w-3" />
                Our Mission
              </Badge>
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                {getContent("home.about.mission.title", "Our Mission")}
              </h3>
              <p className="text-foreground text-base max-w-2xl mx-auto leading-relaxed">
                {getContent("home.about.mission.desc", "Our mission is to learn, build, and innovate through teamwork. We use robotics and science to solve real problems and grow our skills. Together, we support each other and strive to make a positive impact.")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Awards 2026 — stays hidden until content is added in the admin dashboard */}
      {(getContent("home.awards2026.title", "") ||
        getContent("home.awards2026.award1.title", "") ||
        getContent("home.awards2026.award2.title", "")) && (
        <section className="py-20 sm:py-24 bg-muted/20 border-b">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
              {getContent("home.awards2026.title", "") && (
                <div className="text-center mb-14">
                  <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                    <Trophy className="h-3 w-3" />
                    Achievements
                  </Badge>
                  <h2 className="text-4xl sm:text-5xl font-bold mb-3">
                    {getContent("home.awards2026.title", "")}
                  </h2>
                  {getContent("home.awards2026.desc", "") && (
                    <p className="text-foreground text-base max-w-lg mx-auto">
                      {getContent("home.awards2026.desc", "")}
                    </p>
                  )}
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
                {getContent("home.awards2026.award1.title", "") && (
                  <Card
                    className={`border-2 border-emerald-200/80 dark:border-emerald-800/50 overflow-hidden ${
                      getContent("home.awards2026.award2.title", "")
                        ? ""
                        : "sm:col-span-2 sm:mx-auto sm:w-[calc(50%_-_0.75rem)]"
                    }`}
                  >
                    {getContent("home.awards2026.award1.image", "") ? (
                      <div className="aspect-[16/10] bg-muted overflow-hidden">
                        <img
                          src={getContent("home.awards2026.award1.image", "")}
                          alt={getContent("home.awards2026.award1.title", "")}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[16/10] bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 flex items-center justify-center">
                        <Trophy className="h-12 w-12 text-emerald-400/40" />
                      </div>
                    )}
                    <CardContent className="pt-6 pb-6 px-6 text-center">
                      <Badge variant="outline" className="mb-3 text-xs bg-emerald-100/50 dark:bg-emerald-950/30 border-emerald-300/50 dark:border-emerald-700/50">
                        2026
                      </Badge>
                      <h3 className="font-semibold text-lg mb-1">
                        {getContent("home.awards2026.award1.title", "")}
                      </h3>
                      {getContent("home.awards2026.award1.desc", "") && (
                        <p className="text-sm text-foreground">
                          {getContent("home.awards2026.award1.desc", "")}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}
                {getContent("home.awards2026.award2.title", "") && (
                  <Card
                    className={`border-2 border-cyan-200/80 dark:border-cyan-800/50 overflow-hidden ${
                      getContent("home.awards2026.award1.title", "")
                        ? ""
                        : "sm:col-span-2 sm:mx-auto sm:w-[calc(50%_-_0.75rem)]"
                    }`}
                  >
                    {getContent("home.awards2026.award2.image", "") ? (
                      <div className="aspect-[16/10] bg-muted overflow-hidden">
                        <img
                          src={getContent("home.awards2026.award2.image", "")}
                          alt={getContent("home.awards2026.award2.title", "")}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[16/10] bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/20 dark:to-blue-950/20 flex items-center justify-center">
                        <Trophy className="h-12 w-12 text-cyan-400/40" />
                      </div>
                    )}
                    <CardContent className="pt-6 pb-6 px-6 text-center">
                      <Badge variant="outline" className="mb-3 text-xs bg-cyan-100/50 dark:bg-cyan-950/30 border-cyan-300/50 dark:border-cyan-700/50">
                        2026
                      </Badge>
                      <h3 className="font-semibold text-lg mb-1">
                        {getContent("home.awards2026.award2.title", "")}
                      </h3>
                      {getContent("home.awards2026.award2.desc", "") && (
                        <p className="text-sm text-foreground">
                          {getContent("home.awards2026.award2.desc", "")}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Awards */}
      <section className="py-20 sm:py-24 bg-muted/20 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                <Trophy className="h-3 w-3" />
                Achievements
              </Badge>
              <h2 className="text-4xl sm:text-5xl font-bold mb-3">
                {getContent("home.awards.title", "2025 Award Winners")}
              </h2>
              <p className="text-foreground text-base max-w-lg mx-auto">
                {getContent("home.awards.desc", "Recognised for innovation and excellence in FIRST LEGO League.")}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Card className="border-2 border-amber-200/80 dark:border-amber-800/50 overflow-hidden">
                {getContent("home.awards.innovation.image", "") ? (
                  <div className="aspect-[16/10] bg-muted overflow-hidden">
                    <img
                      src={getContent("home.awards.innovation.image", "")}
                      alt={getContent("home.awards.innovation.title", "Innovation Award")}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 flex items-center justify-center">
                    <Trophy className="h-12 w-12 text-amber-400/40" />
                  </div>
                )}
                <CardContent className="pt-6 pb-6 px-6 text-center">
                  <Badge variant="outline" className="mb-3 text-xs bg-amber-100/50 dark:bg-amber-950/30 border-amber-300/50 dark:border-amber-700/50">
                    2025
                  </Badge>
                  <h3 className="font-semibold text-lg mb-1">
                    {getContent("home.awards.innovation.title", "Innovation Award")}
                  </h3>
                  <p className="text-sm text-foreground">
                    {getContent("home.awards.innovation.desc", "Forrestfield Regional Competition")}
                  </p>
                </CardContent>
              </Card>
              <Card className="border-2 border-cyan-200/80 dark:border-cyan-800/50 overflow-hidden">
                {getContent("home.awards.nationals.image", "") ? (
                  <div className="aspect-[16/10] bg-muted overflow-hidden">
                    <img
                      src={getContent("home.awards.nationals.image", "")}
                      alt={getContent("home.awards.nationals.title", "2nd Place Innovation Award")}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/20 dark:to-blue-950/20 flex items-center justify-center">
                    <Trophy className="h-12 w-12 text-cyan-400/40" />
                  </div>
                )}
                <CardContent className="pt-6 pb-6 px-6 text-center">
                  <Badge variant="outline" className="mb-3 text-xs bg-cyan-100/50 dark:bg-cyan-950/30 border-cyan-300/50 dark:border-cyan-700/50">
                    2025
                  </Badge>
                  <h3 className="font-semibold text-lg mb-1">
                    {getContent("home.awards.nationals.title", "2nd Place Innovation Award")}
                  </h3>
                  <p className="text-sm text-foreground">
                    {getContent("home.awards.nationals.desc", "Nationals West Competition")}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="py-20 sm:py-24 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-4xl sm:text-5xl font-bold mb-3">{getContent("home.whataido.title", "WHAT WE DO")}</h2>
              <p className="text-foreground text-base max-w-lg mx-auto">
                {getContent("home.whataido.desc", "Three pillars that make up our FLL journey.")}
              </p>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  href: "/robot",
                  icon: Bot,
                  title: getContent("home.whataido.robot.title", "Robot Design & Programming"),
                  desc: getContent("home.whataido.robot.desc", "We design, build, and program a LEGO robot to complete autonomous missions on the FLL competition field. Our robot uses sensors, motors, and custom code to navigate challenges with precision and reliability."),
                  color: "text-cyan-500",
                  bg: "bg-cyan-50 dark:bg-cyan-950/20",
                  ring: "group-hover:ring-cyan-200 dark:group-hover:ring-cyan-800",
                },
                {
                  href: "/innovation-project",
                  icon: Microscope,
                  title: getContent("home.whataido.innovation.title", "Innovation Project"),
                  desc: getContent("home.whataido.innovation.desc", "We research real world problems and develop creative solutions as part of the FLL Innovation Project. Our team investigates real challenges, experiments with ideas, and presents our findings to experts and the community."),
                  color: "text-purple-500",
                  bg: "bg-purple-50 dark:bg-purple-950/20",
                  ring: "group-hover:ring-purple-200 dark:group-hover:ring-purple-800",
                },
                {
                  href: "/core-values",
                  icon: Heart,
                  title: getContent("home.whataido.values.title", "Core Values"),
                  desc: getContent("home.whataido.values.desc", "We practice discovery, inclusion, teamwork, and fun, the FLL Core Values that guide our team. These values shape how we work together, solve problems, and support each other through every challenge."),
                  color: "text-rose-500",
                  bg: "bg-rose-50 dark:bg-rose-950/20",
                  ring: "group-hover:ring-rose-200 dark:group-hover:ring-rose-800",
                },
              ].map((item) => (
                <Link key={item.href} href={item.href}>
                  <Card
                    className={`h-full transition-all cursor-pointer group ring-1 ring-transparent ${item.ring} hover:shadow-md card-lift`}
                  >
                    <CardContent className="pt-8 pb-8 px-8">
                      <div className={`p-3.5 rounded-xl ${item.bg} w-fit mb-5`}>
                        <item.icon className={`h-6 w-6 ${item.color}`} />
                      </div>
                      <h3 className="font-semibold text-lg mb-2 flex items-center gap-1.5">
                        {item.title}
                        <ArrowUpRight className="h-4 w-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </h3>
                      <p className="text-sm text-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Planner */}
      <section className="py-20 sm:py-24 bg-muted/20 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                <Route className="h-3 w-3" />
                Match Planner
              </Badge>
              <h2 className="text-4xl sm:text-5xl font-bold mb-3">
                {getContent("home.planner.title", "Use Our Planner")}
              </h2>
              <p className="text-foreground text-base max-w-xl mx-auto leading-relaxed">
                {getContent("home.planner.desc", "Plan your whole match on the competition mat, score every mission, and see your strategy before you drive it.")}
              </p>
            </div>
            <Card className="overflow-hidden border-2 border-cyan-200/80 dark:border-cyan-800/50">
              <CardContent className="pt-8 pb-8 px-6 md:px-10">
                <div className="grid gap-8 md:grid-cols-2 items-center">
                  <div>
                    <h3 className="text-2xl font-bold mb-3">
                      {getContent("home.planner.card.title", "Plan every launch, one mat at a time")}
                    </h3>
                    <p className="text-foreground text-sm leading-relaxed mb-6">
                      {getContent("home.planner.card.desc", "Draw robot routes right on the mat, pick your mission points, and the planner totals your score. Log practice attempts, upload a photo of each attachment, and let the analysis point out weak missions, timing risks, and launches you could combine.")}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Link href="/planner">
                        <Button size="lg" className="gap-2 px-6 py-5 text-sm shadow-lg shadow-cyan-500/15">
                          <Route className="h-4 w-4" />
                          Open the planner
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href="/scorer">
                        <Button size="lg" variant="outline" className="gap-2 px-6 py-5 text-sm">
                          <ClipboardCheck className="h-4 w-4" />
                          Practice Game Scorer
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <div className="rounded-xl border bg-background p-5">
                    <ul className="space-y-3">
                      {[
                        "Draw and colour robot routes on the mat",
                        "Score missions and see your match total live",
                        "Analyse time, reliability, risk and plan health",
                        "Upload an attachment photo for every run",
                      ].map((line) => (
                        <li key={line} className="flex items-start gap-2.5 text-sm text-foreground">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-500" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-20 sm:py-24 bg-muted/20 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-4xl sm:text-5xl font-bold mb-3">{getContent("home.explore.title", "EXPLORE MORE")}</h2>
              <p className="text-foreground text-base max-w-lg mx-auto">
                {getContent("home.explore.desc", "Dive deeper into our project and team.")}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { href: "/updates", icon: Calendar, title: getContent("home.explore.updates.title", "Project Updates"), desc: getContent("home.explore.updates.desc", "Follow our progress with regular updates on build sessions, experiments, and competition preparation."), color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/20" },
                { href: "/feedback", icon: MessageSquareText, title: getContent("home.explore.feedback.title", "Innovation Feedback"), desc: getContent("home.explore.feedback.desc", "Read feedback from judges, mentors, and the community on our Innovation Project."), color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-950/20" },
                { href: "/photo-log", icon: Camera, title: getContent("home.explore.photos.title", "Photo Logs"), desc: getContent("home.explore.photos.desc", "See our journey visually through build sessions, team meetings, and competitions."), color: "text-indigo-500", bg: "bg-indigo-50 dark:bg-indigo-950/20" },
                { href: "/dashboard", icon: Target, title: getContent("home.explore.dashboard.title", "Live Dashboard"), desc: getContent("home.explore.dashboard.desc", "Watch real time sensor data from our experiments and robot testing."), color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/20" },
              ].map((item) => (
                <Link key={item.href} href={item.href}>
                  <Card className="h-full transition-all cursor-pointer group hover:shadow-md hover:border-border/80 card-lift">
                    <CardContent className="pt-7 pb-7 px-7">
                      <div className={`p-3 rounded-xl ${item.bg} w-fit mb-4`}>
                        <item.icon className={`h-5 w-5 ${item.color}`} />
                      </div>
                      <h3 className="font-semibold text-sm mb-1.5 flex items-center gap-1.5">
                        {item.title}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </h3>
                      <p className="text-xs text-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Latest Update + Featured Photo side by side */}
      <section className="py-20 sm:py-24 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto grid sm:grid-cols-2 gap-8">
            {/* Latest Update */}
            <div>
              <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                <Calendar className="h-3 w-3" />
                Latest Update
              </Badge>
              {latestUpdate ? (
                <Link href={`/updates/${latestUpdate.id}`}>
                  <Card className="border-2 hover:border-amber-200/80 dark:hover:border-amber-800/50 transition-all hover:shadow-sm cursor-pointer group h-full card-lift">
                    <CardContent className="pt-7 pb-7 px-7">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <Badge variant="outline" className="text-xs font-mono mb-3">
                            {formatUpdateDate(latestUpdate)}
                          </Badge>
                          <h3 className="font-semibold text-lg mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                            {latestUpdate.title}
                          </h3>
                          <p className="text-sm text-foreground line-clamp-3">
                            {latestUpdate.description.slice(0, 160)}
                            {latestUpdate.description.length > 160 ? "..." : ""}
                          </p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-foreground/40 group-hover:text-amber-500 transition-colors shrink-0 mt-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ) : (
                <Card className="border-2 border-dashed h-full">
                  <CardContent className="pt-7">
                    <div className="text-center py-10">
                      <Calendar className="h-10 w-10 mx-auto text-foreground/40 mb-3" />
                      <p className="text-sm text-foreground">No updates yet</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Featured Photo */}
            <div>
              <Badge variant="outline" className="mb-4 gap-1.5 text-xs">
                <Camera className="h-3 w-3" />
                Featured Moment
              </Badge>
              {featuredPhoto ? (
                <Link href={`/photo-log/${featuredPhoto.id}`}>
                  <Card className="border-2 hover:border-indigo-200/80 dark:hover:border-indigo-800/50 transition-all hover:shadow-sm cursor-pointer group overflow-hidden h-full card-lift">
                    <div className="aspect-[16/10] bg-muted overflow-hidden relative">
                      <img
                        src={featuredPhoto.photos[0]}
                        alt={featuredPhoto.title}
                        className="h-full w-full object-contain bg-muted group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="pt-5 pb-7 px-7">
                      <h3 className="font-semibold text-lg mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {featuredPhoto.title}
                      </h3>
                      <p className="text-xs text-foreground line-clamp-2">
                        {featuredPhoto.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ) : (
                <Card className="border-2 border-dashed h-full">
                  <CardContent className="pt-7">
                    <div className="text-center py-10">
                      <Camera className="h-10 w-10 mx-auto text-foreground/40 mb-3" />
                      <p className="text-sm text-foreground">No photos yet</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sponsor */}
      <section className="py-20 sm:py-24 bg-muted/20 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground mb-8">
              Proudly Supported By
            </p>
            {getContent("site.sponsor.logo", "") ? (
              <a
                href={getContent("site.sponsor.url", "https://www.facebook.com/DNARacingWA/")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block group"
              >
                <img
                  src={getContent("site.sponsor.logo", "")}
                  alt="Sponsor"
                  className="h-24 sm:h-28 md:h-32 object-contain mx-auto mb-6 transition-transform duration-200 group-hover:scale-105"
                />
              </a>
            ) : (
              <div className="inline-flex items-center justify-center h-24 sm:h-28 md:h-32 w-48 rounded-xl border-2 border-dashed border-muted-foreground/20 mb-6">
                <span className="text-xs text-foreground">Sponsor logo</span>
              </div>
            )}
            <p className="text-sm text-foreground max-w-md mx-auto leading-relaxed">
              Thank you for supporting Billistic Beaniez and helping our team pursue robotics, engineering and STEM.
            </p>
            {getContent("site.sponsor.logo", "") && (
              <a
                href={getContent("site.sponsor.url", "https://www.facebook.com/DNARacingWA/")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-5 text-sm font-medium text-foreground hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                VISIT SPONSOR <ArrowRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-600 via-blue-500 to-emerald-500" />
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA2KSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center">
          <div className="max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 mb-8 px-5 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
              <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
              <span className="text-sm font-medium text-white/90">Billistic Beaniez</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-5 text-balance leading-tight">
              {getContent("home.cta.title", "Follow Our FLL Journey")}
            </h2>
            <p className="text-cyan-100 max-w-lg mx-auto mb-10 text-base sm:text-lg leading-relaxed">
              {getContent("home.cta.desc", "Follow Billistic Beaniez as we build, learn, and compete in FIRST LEGO League robotics competitions.")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="gap-2 px-10 py-6 text-base bg-white text-cyan-700 hover:bg-white/90 shadow-xl shadow-black/10 font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]">
                  {getContent("home.cta.button", "Get in Touch")}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/photo-log">
                <Button size="lg" variant="outline" className="gap-2 px-10 py-6 text-base bg-transparent border-white/30 text-white hover:bg-white/10 font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]">
                  <Camera className="h-5 w-5" />
                  View Photos
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
