"use client";

import { useState, type FormEvent } from "react";
import { useId } from "react";
import { Check, ChevronDown } from "lucide-react";
import { WhatsAppLogo } from "@/components/whatsapp-logo";
import { whatsapp } from "@/lib/catalog";

export function FeedbackForm() {
  const [rating, setRating] = useState(5);
  const [kind, setKind] = useState("");
  const [kindOpen, setKindOpen] = useState(false);
  const kindId = useId();
  const kindOptions = [
    "Atendimento",
    "Produto ou repertório",
    "Compra e entrega",
    "Experiência geral",
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const kind = String(form.get("kind") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const text = [
      "Olá! Quero enviar um feedback para a LF CDs.",
      `Nome: ${name}`,
      `Avaliação: ${rating} de 5 estrelas`,
      `Sobre: ${kind}`,
      `Comentário: ${message}`,
    ].join("\n");
    window.open(whatsapp(text), "_blank", "noopener,noreferrer");
  }

  return (
    <form className="feedback-form" onSubmit={handleSubmit}>
      <label className="feedback-field">
        <span>Seu nome *</span>
        <input
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Como podemos chamar você?"
          maxLength={80}
          required
        />
      </label>

      <fieldset className="feedback-rating">
        <legend>Sua avaliação *</legend>
        <div className="feedback-stars" role="radiogroup" aria-label="Avaliação">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                aria-label={`${value} ${value === 1 ? "estrela" : "estrelas"}`}
              />
              <span aria-hidden="true">★</span>
            </label>
          ))}
          <span className="feedback-rating-value">{rating} de 5</span>
        </div>
      </fieldset>

      <div className="feedback-field">
        <span>O que você está avaliando? *</span>
        <input type="hidden" name="kind" value={kind} required />
        <div className={`feedback-select${kindOpen ? " is-open" : ""}`}>
          <button
            id={kindId}
            className="feedback-select-trigger"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={kindOpen}
            aria-controls={`${kindId}-options`}
            onClick={() => setKindOpen((open) => !open)}
          >
            <span className={kind ? "" : "feedback-select-placeholder"}>
              {kind || "Selecione uma opção"}
            </span>
            <ChevronDown size={19} aria-hidden="true" />
          </button>
          {kindOpen && (
            <div
              className="feedback-select-options"
              id={`${kindId}-options`}
              role="listbox"
              aria-labelledby={kindId}
            >
              {kindOptions.map((option) => (
                <button
                  className={`feedback-select-option${kind === option ? " is-selected" : ""}`}
                  type="button"
                  role="option"
                  aria-selected={kind === option}
                  key={option}
                  onClick={() => {
                    setKind(option);
                    setKindOpen(false);
                  }}
                >
                  <span>{option}</span>
                  {kind === option && <Check size={17} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <label className="feedback-field">
        <span>Seu comentário *</span>
        <textarea
          name="message"
          placeholder="Conte um pouco sobre sua experiência..."
          rows={5}
          minLength={8}
          maxLength={1000}
          required
        />
        <small>Não inclua dados de cartão ou outras informações financeiras.</small>
      </label>

      <button className="button feedback-submit" type="submit">
        <WhatsAppLogo size={18} /> Revisar e enviar pelo WhatsApp
      </button>
      <p className="feedback-privacy">
        O WhatsApp será aberto com sua mensagem preenchida. Você poderá revisar e
        decidir se deseja enviá-la.
      </p>
    </form>
  );
}
