import { useEffect, useRef, useState } from "react";

interface TurnstileRenderOptions {
  sitekey: string;
  action: string;
  appearance: "interaction-only";
  theme: "auto";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
}

interface CloudflareTurnstile {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: CloudflareTurnstile;
  }
}

interface TurnstileWidgetProps {
  siteKey: string;
  resetKey: number;
  onTokenChange: (token: string) => void;
}

let turnstileScriptPromise: Promise<CloudflareTurnstile> | undefined;

function loadTurnstile(): Promise<CloudflareTurnstile> {
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (!turnstileScriptPromise) {
    const scriptPromise = new Promise<CloudflareTurnstile>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.turnstile) {
          resolve(window.turnstile);
        } else {
          reject(new Error("Cloudflare Turnstile failed to initialize."));
        }
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("Cloudflare Turnstile could not be loaded."));
      };
      document.head.appendChild(script);
    });
    turnstileScriptPromise = scriptPromise.catch((loadError: unknown): CloudflareTurnstile => {
      turnstileScriptPromise = undefined;
      throw loadError;
    });
  }

  const pendingScript = turnstileScriptPromise;
  if (pendingScript) return pendingScript;
  return Promise.reject(new Error("Cloudflare Turnstile failed to initialize."));
}

export function TurnstileWidget({
  siteKey,
  resetKey,
  onTokenChange,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let disposed = false;
    const container = containerRef.current;

    if (!container) return;

    setIsLoading(true);
    setError("");
    void loadTurnstile()
      .then((turnstile) => {
        if (disposed) return;
        widgetIdRef.current = turnstile.render(container, {
          sitekey: siteKey,
          action: "hr_chat",
          appearance: "interaction-only",
          theme: "auto",
          callback: (token) => {
            onTokenChange(token);
            setIsLoading(false);
            setError("");
          },
          "expired-callback": () => {
            onTokenChange("");
            setIsLoading(false);
            setError("Security check expired. Please wait for it to refresh.");
          },
          "error-callback": () => {
            onTokenChange("");
            setIsLoading(false);
            setError("The security check failed to load. Please try again.");
          },
        });
      })
      .catch(() => {
        if (!disposed) {
          onTokenChange("");
          setIsLoading(false);
          setError("The security check could not be loaded. Please try again later.");
        }
      });

    return () => {
      disposed = true;
      if (widgetIdRef.current) {
        window.turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [onTokenChange, siteKey]);

  useEffect(() => {
    if (resetKey === 0 || !widgetIdRef.current || !window.turnstile) return;
    setIsLoading(true);
    setError("");
    window.turnstile.reset(widgetIdRef.current);
  }, [resetKey]);

  return (
    <div className="mb-3" aria-live="polite">
      <div ref={containerRef} />
      {isLoading && <p role="status" className="text-xs text-muted-foreground">Loading security check...</p>}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
