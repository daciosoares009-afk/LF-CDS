"use client";

import { Download, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function subscribeToDisplayMode(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const query = window.matchMedia("(display-mode: standalone)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getDisplayMode() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const [installedByEvent, setInstalledByEvent] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const installed =
    useSyncExternalStore(subscribeToDisplayMode, getDisplayMode, () => false) ||
    installedByEvent;

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalledByEvent(true);
      setInstallPrompt(null);
      setShowHelp(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (showHelp && !dialog.open) dialog.showModal();
    if (!showHelp && dialog.open) dialog.close();
  }, [showHelp]);

  async function handleInstall() {
    if (!installPrompt) {
      setIsIos(/iPad|iPhone|iPod/.test(navigator.userAgent));
      setShowHelp(true);
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstalledByEvent(true);
    setInstallPrompt(null);
  }

  return (
    <>
      {!installed && (
        <button
          className="pwa-install-button"
          type="button"
          onClick={handleInstall}
          aria-haspopup="dialog"
        >
          <Download size={17} aria-hidden="true" /> Instalar LF CDs
        </button>
      )}
      <dialog
        aria-labelledby="pwa-install-title"
        className="pwa-install-dialog"
        onClose={() => setShowHelp(false)}
        ref={dialogRef}
      >
            <button
              aria-label="Fechar instruções"
              className="pwa-dialog-close"
              onClick={() => dialogRef.current?.close()}
              type="button"
            >
              <X size={20} />
            </button>
            <p className="eyebrow">LF CDs NO SEU CELULAR</p>
            <h2 id="pwa-install-title">Adicione a loja à tela inicial</h2>
            <p>
              {isIos
                ? "No Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”."
                : "Abra o menu do navegador e escolha “Instalar app” ou “Adicionar à tela inicial”."}
            </p>
            <button
              className="button"
              onClick={() => dialogRef.current?.close()}
              type="button"
            >
              Entendi
            </button>
      </dialog>
    </>
  );
}
