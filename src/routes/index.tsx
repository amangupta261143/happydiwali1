import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Happy Diwali! — Send Your Wishes" },
      { name: "description", content: "Light a diya and send personalised Diwali wishes to your loved ones." },
      { property: "og:title", content: "Happy Diwali! — Send Your Wishes" },
      { property: "og:description", content: "Light a diya and send personalised Diwali wishes to your loved ones." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/diwali.html"
      title="Happy Diwali"
      allow="autoplay; clipboard-write; web-share"
      className="fixed inset-0 h-full w-full border-0"
    />
  );
}
