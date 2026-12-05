"use client";

import React, { useState } from "react";
import { Header } from "@/components/site/Header";
import { HeroSection } from "@/components/site/HeroSection";
import { PhilosophyStrip } from "@/components/site/PhilosophyStrip";
import { ServicesLedger } from "@/components/site/ServicesLedger";
import { BarbersShowcase } from "@/components/site/BarbersShowcase";
import { BookingFeedbackSection } from "@/components/site/BookingFeedbackSection";
import { Footer } from "@/components/site/Footer";
import { AiAssistantWidget } from "@/components/assistant/AiAssistantWidget";
import type {
  AssistantReply,
  BarberItem,
  ServiceItem,
  SiteBundle,
} from "@/types/cms";

interface BarbershopClientPageProps {
  initialData: SiteBundle;
}

export function BarbershopClientPage({ initialData }: BarbershopClientPageProps) {
  const [selectedService, setSelectedService] = useState(
    initialData.services[0]?.title ?? ""
  );
  const [selectedBarber, setSelectedBarber] = useState(
    initialData.barbers[0]?.name ?? ""
  );

  function scrollToBooking() {
    const el = document.getElementById("booking");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleSelectService(service: ServiceItem) {
    setSelectedService(service.title);
    scrollToBooking();
  }

  function handleSelectBarber(barber: BarberItem) {
    setSelectedBarber(barber.name);
    scrollToBooking();
  }

  async function handleSubmitBooking(payload: {
    clientName: string;
    phone: string;
    serviceTitle: string;
    barberName: string;
    preferredDate: string;
    message: string;
  }) {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, source: "web" }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error || "Failed to send booking");
    }
  }

  async function handleAskAssistant(question: string): Promise<AssistantReply> {
    const res = await fetch("/api/assistant/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    if (!res.ok) {
      throw new Error("Assistant failed");
    }
    return (await res.json()) as AssistantReply;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Header
        brandName={initialData.settings.brandName}
        phone={initialData.settings.phone}
      />

      <main>
        <HeroSection settings={initialData.settings} />
        <PhilosophyStrip standards={initialData.settings.standards} />
        <ServicesLedger
          services={initialData.services}
          onSelectService={handleSelectService}
        />
        <BarbersShowcase
          barbers={initialData.barbers}
          onSelectBarber={handleSelectBarber}
        />
        <BookingFeedbackSection
          settings={initialData.settings}
          services={initialData.services}
          barbers={initialData.barbers}
          selectedService={selectedService}
          selectedBarber={selectedBarber}
          onServiceChange={setSelectedService}
          onBarberChange={setSelectedBarber}
          onSubmitted={handleSubmitBooking}
        />
      </main>

      <Footer settings={initialData.settings} />
      <AiAssistantWidget
        qaEntries={initialData.qaEntries}
        onAskServer={handleAskAssistant}
      />
    </div>
  );
}
