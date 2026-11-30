"use client";

import ContactWithGlobe from "@/components/ui/contact-with-globe";
import { Mail, MessageCircle, Github, Instagram, Facebook } from "lucide-react";
import { UpworkIcon, TikTokIcon } from "@/components/ui/social-icons";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp-config";

export function Contact() {
  const contactLinks = [
    {
      icon: Mail,
      label: "hello@premiergrowth.studio",
      href: "mailto:hello@premiergrowth.studio",
    },
    {
      icon: MessageCircle,
      label: "Chat on WhatsApp (Ticket Support)",
      href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("🎫 Hi premiergrowth! I'd like to discuss a new project.")}`,
    },
    {
      icon: UpworkIcon,
      label: "upwork.com/freelancers/premiergrowth",
      href: "https://www.upwork.com/freelancers/premiergrowth",
    },
    {
      icon: Github,
      label: "github.com/premiergrowth",
      href: "https://github.com/premiergrowth",
    },
    {
      icon: Instagram,
      label: "instagram.com/premiergrowth.co",
      href: "https://www.instagram.com/premiergrowth.co/",
    },
    {
      icon: Facebook,
      label: "facebook.com/premiergrowth",
      href: "https://www.facebook.com/profile.php?id=61596799148497",
    },
    {
      icon: TikTokIcon,
      label: "tiktok.com/@premiergrowth.studio",
      href: "https://www.tiktok.com/@premiergrowth.studio",
    },
  ];

  return (
    <ContactWithGlobe
      id="contact"
      subtitle="// 05 · Get In Touch"
      title="Let's build something extraordinary."
      description="Have a high-impact product, custom web experience, or intelligent software system in mind? Let's connect and engineer it together."
      contactLinks={contactLinks}
    />
  );
}

export default Contact;
