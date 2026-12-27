import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

// License: MIT — Ethical Hacking Academy portal.
// This component is also rendered by dist/404.html for GitHub Pages fallback.
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center" data-testid="not-found">
      <p className="text-6xl font-extrabold text-primary">404</p>
      <p className="max-w-md text-sm text-muted-foreground">
        This route does not exist in the academy. If you reached it from a bookmark after a deploy, the sub-path base
        may have changed — try the library instead.
      </p>
      <Link to="/library">
        <Button>Open the Library</Button>
      </Link>
    </div>
  );
}
