import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// License: MIT — Ethical Hacking Academy portal.
export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-primary">About this project</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The Ethical Hacking Academy is a FOSS educational ecosystem: a full-length book, a companion workbook, a
          multi-file tutorial series, complete training materials, a reference application, and this portal — built as a
          single GitHub-ready repository. Code is MIT-licensed; book text and figures are CC BY-SA 4.0. All third-party
          dependencies are listed with licenses in <code>THIRD_PARTY_NOTICES.md</code>, and media attributions live in{" "}
          <code>website/public/content/attributions.json</code>.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">About the Author</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-foreground/90">
          <p>
            <strong>Sean Wong</strong> is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
            Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and
            cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through
            training in Singapore and regulated industries, he helps engineers and technical leaders move from
            experimental AI pilots to resilient production systems.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge>Enterprise Architecture</Badge>
            <Badge variant="secondary">Agentic AI Engineering</Badge>
            <Badge variant="secondary">Cybersecurity Operations</Badge>
            <Badge variant="accent">ACTA-Certified Training</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ethics & Scope</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-foreground/90">
          <p>
            Everything in this ecosystem is taught for defense. All labs operate on private lab ranges (10.0.5.0/24,
            192.168.56.0/24) or on data you supply to client-side tools. No module generates network traffic toward
            third parties, and the curriculum's first chapter — and its final exam — grade authorization discipline
            alongside technical skill.
          </p>
          <p className="mt-2 text-muted-foreground">
            In Singapore, the Computer Misuse Act 1993 (as amended) and the Cybersecurity Act 2018 govern this space;
            equivalent statutes exist in nearly every jurisdiction. The signature on a scope document is the boundary of
            the craft.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
