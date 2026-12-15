"use client";

import {
  Headphones,
  Watch,
  Ear,
  PlugCharging,
  BatteryChargingVertical,
  DeviceMobile,
  DeviceMobileCamera,
  Microphone,
  Sun,
  Aperture,
  Television,
  ProjectorScreen,
  GameController,
  LightbulbFilament,
  ShieldCheck,
  SpeakerHigh,
  Desktop,
  PlugsConnected,
  PushPin,
  SquaresFour,
} from "@phosphor-icons/react";
import type { CategoryIconKey } from "./types";

export function CategoryIcon({ iconKey }: { iconKey: CategoryIconKey }) {
  const props = { size: 24, weight: "duotone" as const, "aria-hidden": true as const };
  switch (iconKey) {
    case "earbuds":
      return <Ear {...props} />;
    case "smartwatch":
      return <Watch {...props} />;
    case "headphones":
      return <Headphones {...props} />;
    case "charger":
      return <PlugCharging {...props} />;
    case "powerbank":
      return <BatteryChargingVertical {...props} />;
    case "android-case":
      return <DeviceMobile {...props} />;
    case "iphone-case":
      return <DeviceMobileCamera {...props} />;
    case "mic":
      return <Microphone {...props} />;
    case "lighting":
      return <Sun {...props} />;
    case "tripod":
      return <Aperture {...props} />;
    case "android-tv":
      return <Television {...props} />;
    case "projector":
      return <ProjectorScreen {...props} />;
    case "gaming-stick":
      return <GameController {...props} />;
    case "led-strip":
      return <LightbulbFilament {...props} />;
    case "airpods-case":
      return <ShieldCheck {...props} />;
    case "speaker":
      return <SpeakerHigh {...props} />;
    case "computer":
      return <Desktop {...props} />;
    case "cables":
      return <PlugsConnected {...props} />;
    case "holder":
      return <PushPin {...props} />;
    case "gaming":
      return <GameController {...props} />;
    case "other":
      return <SquaresFour {...props} />;
  }
}
