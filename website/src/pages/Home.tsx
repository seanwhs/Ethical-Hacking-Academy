import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, FlaskConical, Gamepad2, GraduationCap, MonitorPlay, Upload } from "lucide-react";

// License: MIT — Ethical Hacking Academy portal.
export default function Home() {
  const features = [
    { icon: BookOpen, title: "Full-Length Book", desc: "12 chapters, 26,000+ words: from the ethical mindset to the capstone report — with figures, rigor tracks, and self-checks.", to: "/read/main-book/front-matter" },
    { icon: FlaskConical, title: "Companion Workbook", desc: "12 hands-on labs, architecture worksheets, debugging challenges, and complete worked answer keys.", to: "/read/workbook/wb-front" },
    { icon: MonitorPlay, title: "Embedded Live Demo", desc: "The SecurityLab console runs client-side in a sandboxed frame: hashes, entropy, ciphers, subnets, log analysis.", to: "/live-demo" },
    { icon: Gamepad2, title: "3D Simulation", desc: "Packet Quest — route packets past firewalls and IDS nodes, answering checkpoint questions in 3D.", to: "/simulation" },
    { icon: GraduationCap, title: "Mastery Tracker", desc: "Quizzes with rationales, visited-doc and lab tracking, JSON/CSV export and import — all client-side.", to: "/mastery" },
    { icon: Upload, title: "Content Uploader", desc: "Bring your own books, comics, videos, and slides: MIME-validated, stored in your browser's IndexedDB.", to: "/uploader" },
  ];
  return (
    <div className="animate-fade-in space-y-10">
      <section className="rounded-2xl border bg-gradient-to-br from-card via-card to-secondary/70 p-8 md:p-12">
        <Badge variant="accent" className="mb-4">DRAFT EDITION · DECEMBER 2026</Badge>
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-primary md:text-5xl">
          Ethical Hacking: From Footprinting to Fortification
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          A CEH-aligned practitioner curriculum for working professionals — full-length book, companion workbook,
          multi-file tutorials, trainer and student guides, a FOSS reference application, and this interactive portal.
          Everything here is FOSS (MIT code, CC BY-SA 4.0 text) and every technique is taught inside authorized lab
          boundaries.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/library">
            <Button size="lg">Open the Library</Button>
          </Link>
          <Link to="/live-demo">
            <Button variant="outline" size="lg">Try the Live Demo</Button>
          </Link>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Author: <strong>Sean Wong</strong> — Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
          Technical Trainer, Singapore.
        </p>
      </section>

      <section aria-label="Portal features" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, desc, to }) => (
          <Card key={title} className="transition-shadow hover:shadow-md">
            <CardHeader>
              <Icon className="mb-2 h-6 w-6 text-primary" aria-hidden />
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription>{desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to={to} className="text-sm font-medium text-primary underline-offset-2 hover:underline">
                Open →
              </Link>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="rounded-xl border-l-4 border-l-accent bg-card p-5" data-callout="keyconcept">
        <div className="callout-label text-accent">AUTHORIZATION FIRST</div>
        <p className="text-sm leading-6 text-foreground/90">
          An ethical hacker has (1) explicit written authorization, (2) a defined scope and window, (3) an agreed way to
          stop immediately, and (4) a commitment to report everything found. Remove any one of the four and the activity
          is no longer ethical hacking. Every lab in this curriculum runs on the private ranges 10.0.5.0/24 and
          192.168.56.0/24.
        </p>
      </section>
    </div>
  );
}
