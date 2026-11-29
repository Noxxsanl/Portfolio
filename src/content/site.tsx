/**
 * Everything the page says lives here — swap these values to make the site yours.
 * The components only read from this file.
 *
 * PLACEHOLDER COPY: the projects, experience, numbers, email and links below were written to
 * show off the layout. Replace them with your own before publishing.
 */
import type { ReactNode } from "react";

export const site = {
  name: "Noxsanl",
  /** The wordmark in the top bar. */
  initials: "NX",
  title: "Noxsanl — Embedded Systems & AI Engineer",
  description:
    "Portfolio of Noxsanl: embedded systems, edge AI and full-stack engineering — from MCU firmware to cloud dashboards.",
  email: "hello@noxsanl.dev",
  year: "2026",
};

/** External links. Leave one as "#" until you have it; the terminal reports it as not set. */
export const links = {
  github: "#",
  blog: "#",
  linkedin: "#",
};

/** Top-bar navigation. Each `id` is the id of a section in src/components. */
export const nav = [
  { id: "work", label: "Work" },
  { id: "expertise", label: "Expertise" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

/** The BIOS-style boot screen shown once per browser session. */
export const boot = {
  title: "NX-BIOS v2.6",
  copyright: `(C) ${site.year} ${site.name.toUpperCase()} SYSTEMS`,
  checks: [
    ["CPU0", "Xtensa LX7 · 240 MHz"],
    ["Memory", "512 KB SRAM · 8 MB PSRAM"],
    ["Sensor bus", "I²C · SPI · UART"],
    ["Neural link", "Handshake"],
    ["Mount", "/portfolio"],
  ] as [string, string][],
  loading: "Booting",
  ready: "Boot complete — welcome, human.",
  skip: "Press any key to skip",
};

export type Action = {
  label: string;
  href: string;
  icon?: "github" | "book" | "mail";
  primary?: boolean;
};

export const hero: {
  kicker: string;
  status: string;
  tag: string;
  hello: string;
  /** The big name, one entry per line. Keep each line to ~8 characters or it outgrows the column. */
  name: string[];
  roles: string[];
  intro: ReactNode;
  actions: Action[];
  /** Optional photo in /public (e.g. "/me.jpg"). Without one, a cyborg eye stands in. */
  avatar?: string;
  location: string;
  /** IANA time zone for the live clock under the buttons. */
  timeZone: string;
  utc: string;
} = {
  kicker: `Portfolio · ${site.year}`,
  status: "Open to work",
  tag: "<NX />",
  hello: "Hi, I'm Noxsanl —",
  name: ["Noxsanl"],
  roles: ["Embedded Systems Engineer", "AI & Full-stack Developer"],
  intro: (
    <>
      Part human, part firmware. I build connected systems end to end — from bare-metal C on a
      microcontroller to the models and dashboards that make sense of its signals — turning raw
      voltage into products people actually use.
    </>
  ),
  actions: [
    { label: "GitHub", href: links.github, icon: "github", primary: true },
    { label: "Tech blog", href: links.blog, icon: "book" },
    { label: "Contact", href: "#contact" },
  ],
  location: "Vietnam",
  timeZone: "Asia/Ho_Chi_Minh",
  utc: "GMT+7",
};

/** The code window in the hero. It is syntax-highlighted and typed out after the boot screen. */
export const firmware = {
  file: "cortex.c",
  code: `#include "freertos/FreeRTOS.h"
#include "neural_link.h"

void sense_task(void *arg) {
  for (;;) {
    float v = sensor_read(ADC_CH0);
    link_publish("bio/signal", v);
    vTaskDelay(pdMS_TO_TICKS(1000));
  }
}

void app_main(void) {
  link_connect("mqtts://edge.local");
  xTaskCreate(sense_task, "sense",
              4096, NULL, 5, NULL);
}`,
};

/** The live "device status" panel under the code window. Uptime and pulse tick on their own. */
export const device = {
  title: "Device status",
  rows: [
    { key: "Board", value: "ESP32-S3" },
    { key: "RTOS", value: "FreeRTOS v10.5" },
    { key: "Link", value: "MQTTS · edge.local" },
    { key: "Task", value: "sense_task [RUNNING]" },
  ],
  /** Seconds already on the uptime clock when the page loads. */
  uptime: 252,
  /** Resting heart rate for the ECG row: the human half of the device. */
  bpm: 72,
};

export const stack = ["ESP32", "FreeRTOS", "MQTT", "TinyML", "PyTorch", "React", "TypeScript", "C/C++"];

/** The two crossed tapes between the hero and the work. */
export const marquee = {
  bus: ["Firmware", "Hardware", "Edge AI", "Cloud", "Interface"],
  telemetry: [
    "Signal acquired",
    "Latency 12 ms",
    "Packet loss 0.0%",
    "Link stable",
    "Core 41 °C",
    "Battery 98%",
  ],
};

// In `heading`s below, wrap a word in *stars* to light it up in lime.

export const work = {
  index: "01",
  label: "Selected work",
  heading: "Systems I've shipped — from *silicon* to *screen.*",
};

export type Project = {
  /** Module number shown on the card. */
  id: string;
  title: string;
  year: string;
  status: "Deployed" | "Prototype" | "Research" | "Open source";
  blurb: string;
  /** The signal path drawn across the card: 3–4 short stops, input → output. */
  flow: string[];
  tags: string[];
  role: string;
  outcome: string;
  /** Shown as "Under the hood" in the spec sheet. */
  detail: string;
  /** Optional link to a repo or write-up; the title becomes a link. */
  href?: string;
};

export const projects: Project[] = [
  {
    id: "MOD-01",
    title: "Synapse Glove",
    year: "2026",
    status: "Prototype",
    blurb:
      "A sensor glove that turns sign-language gestures into text in real time — five flex sensors and an IMU, classified on the wrist by a 40 KB neural net.",
    flow: ["Flex + IMU", "nRF52840", "TinyML", "BLE app"],
    tags: ["nRF52840", "Zephyr", "TinyML", "React Native"],
    role: "Hardware, firmware and model training",
    outcome: "93% accuracy across 26 signs at 40 ms latency; 14 hours on a 300 mAh cell.",
    detail:
      "The model is int8-quantized and runs from flash. Sampling, inference and BLE notifications share one Zephyr work queue, so nothing ever blocks the radio.",
  },
  {
    id: "MOD-02",
    title: "Greenhouse Mesh",
    year: "2025",
    status: "Deployed",
    blurb:
      "Twenty-four solar ESP32 nodes watch soil, light and humidity across three greenhouses and stream it all to a live dashboard.",
    flow: ["Soil · SHT40", "ESP32-C3", "AWS IoT", "Dashboard"],
    tags: ["ESP-IDF", "ESP-NOW", "MQTT", "React"],
    role: "System design, firmware, dashboard",
    outcome: "Irrigation water down 31% in the first season; nodes run nine months per charge.",
    detail:
      "Nodes deep-sleep 98% of the time and batch their readings. ESP-NOW hops carry them to a single gateway — the only node that holds a Wi-Fi link.",
  },
  {
    id: "MOD-03",
    title: "Pulse Edge",
    year: "2025",
    status: "Research",
    blurb:
      "A chest-strap ECG that spots arrhythmia on the device itself instead of in the cloud, so alerts still fire with no signal.",
    flow: ["AD8232 ECG", "ESP32-S3", "1D-CNN", "Alerts"],
    tags: ["FreeRTOS", "DSP", "PyTorch", "TFLite Micro"],
    role: "Signal processing, model, firmware",
    outcome: "F1 of 0.91 on MIT-BIH; flags an event in under 200 ms without a network.",
    detail:
      "A 250 Hz FreeRTOS pipeline band-passes and windows the signal; a 1D-CNN trained in PyTorch runs through TFLite Micro on the second core.",
  },
  {
    id: "MOD-04",
    title: "OTA Fleet Console",
    year: "2024",
    status: "Deployed",
    blurb:
      "A full-stack console to stage, sign and roll out firmware to 3,000+ devices — with health checks and automatic rollback.",
    flow: ["CI build", "Signer", "OTA API", "Fleet"],
    tags: ["Next.js", "Go", "PostgreSQL", "mTLS"],
    role: "Full-stack lead",
    outcome: "Release time cut from two days to twenty minutes; zero bricked devices in 41 rollouts.",
    detail:
      "Images are signed in CI. Devices verify them with secure boot, flash the passive slot, and fall back on their own if the post-update health check fails.",
  },
  {
    id: "MOD-05",
    title: "Line-Sight Rover",
    year: "2023",
    status: "Open source",
    blurb:
      "An autonomous rover that reads the track with a camera and holds it with a PID loop — built for a university robotics cup.",
    flow: ["Camera", "Raspberry Pi", "STM32", "Motors"],
    tags: ["OpenCV", "Python", "STM32", "PID"],
    role: "Vision, control loop, motor PCB",
    outcome: "Second of 32 teams; laps 18% faster than the next rover.",
    detail:
      "The Pi finds the lane at 30 fps and sends a heading over UART; the STM32 closes the motor loop at 1 kHz on its own timer interrupt.",
  },
];

export type Chip = {
  /** Reference designator, as printed on a board. */
  part: string;
  name: string;
  code: string;
  /** Eight pins read best: 1–4 down the left, 5–8 up the right, like a real DIP package. */
  pins: string[];
};

export const expertise = {
  index: "02",
  label: "Expertise",
  heading: "Four layers of the stack, *one* engineer.",
  facts: [
    { label: "Based in", value: "Vietnam · GMT+7" },
    { label: "Focus", value: "Edge AI · IoT" },
    { label: "Shipping since", value: "2021" },
    { label: "Status", value: "Open to work" },
  ],
  chips: [
    {
      part: "U1",
      name: "Firmware",
      code: "NX-FW08",
      pins: ["C / C++", "Rust", "ESP-IDF", "STM32 HAL", "FreeRTOS", "Zephyr", "Bootloaders", "Low power"],
    },
    {
      part: "U2",
      name: "Hardware",
      code: "NX-HW08",
      pins: ["KiCad", "PCB layout", "Sensors", "Power", "Oscilloscope", "Logic analyzer", "Soldering", "3D printing"],
    },
    {
      part: "U3",
      name: "Edge AI",
      code: "NX-AI08",
      pins: ["Python", "PyTorch", "TFLite Micro", "Quantization", "OpenCV", "Edge Impulse", "ONNX", "Data pipelines"],
    },
    {
      part: "U4",
      name: "Web stack",
      code: "NX-WB08",
      pins: ["TypeScript", "React", "Next.js", "Node.js", "Go", "PostgreSQL", "MQTT / WS", "AWS IoT"],
    },
  ] satisfies Chip[],
};

export type Release = {
  version: string;
  period: string;
  role: string;
  org: string;
  points: string[];
  tags: string[];
  current?: boolean;
};

export const experience: {
  index: string;
  label: string;
  heading: string;
  entries: Release[];
} = {
  index: "03",
  label: "Experience",
  heading: "A career, versioned like *firmware.*",
  entries: [
    {
      version: "v3.0",
      period: "2025 — Now",
      role: "Embedded Software Engineer",
      org: "Edgewave Labs",
      current: true,
      points: [
        "Own the firmware for a fleet of 3,000 ESP32-S3 sensor nodes across four product lines.",
        "Cut average power draw by 38% with an event-driven deep-sleep scheduler.",
        "Built the signed OTA pipeline that now ships every release.",
      ],
      tags: ["ESP-IDF", "FreeRTOS", "Secure boot"],
    },
    {
      version: "v2.0",
      period: "2023 — 2025",
      role: "Full-stack Developer",
      org: "Lumora Studio",
      points: [
        "Shipped real-time telemetry dashboards for six IoT clients — React and Node, MQTT over WebSockets.",
        "Designed a time-series schema that takes 40 million readings a day.",
      ],
      tags: ["React", "Node.js", "TimescaleDB"],
    },
    {
      version: "v1.1",
      period: "2022 — 2023",
      role: "AI Research Intern",
      org: "Embedded Intelligence Lab",
      points: [
        "Trained and int8-quantized keyword-spotting CNNs small enough for 64 KB of RAM.",
        "Co-authored a workshop paper on on-device anomaly detection.",
      ],
      tags: ["PyTorch", "TinyML", "Quantization"],
    },
    {
      version: "v1.0",
      period: "2019 — 2023",
      role: "B.Eng. Computer Engineering",
      org: "University of Technology",
      points: [
        "Robotics club lead; designed the team's first four-layer PCB.",
        "Graduated with honours — thesis on low-power edge inference.",
      ],
      tags: ["Robotics", "PCB design"],
    },
  ],
};

export type Social = { label: string; href: string };

export const contact: {
  index: string;
  label: string;
  heading: string;
  sub: string;
  socials: Social[];
  terminal: { user: string; host: string; greeting: string[]; bio: string };
  footer: { credit: string; made: string; status: string };
} = {
  index: "04",
  label: "Contact",
  heading: "Got hardware that needs a *brain?*",
  sub: "Or a model that needs a body. Either way — open a channel, and I'll answer within a day.",
  socials: [
    { label: "GitHub", href: links.github },
    { label: "LinkedIn", href: links.linkedin },
    { label: "Tech blog", href: links.blog },
  ],
  terminal: {
    user: "guest",
    host: "cortex",
    greeting: ["NX-SHELL 2.6 — secure channel open.", "Type `help` to see what I can do."],
    bio: "Embedded engineer with an AI habit and a full-stack side. I write firmware that sips power, train models small enough to live on a microcontroller, and build the dashboards that make their data useful.",
  },
  footer: {
    credit: `© ${site.year} ${site.name}`,
    made: "Designed & soldered in Vietnam",
    status: "All systems nominal",
  },
};
