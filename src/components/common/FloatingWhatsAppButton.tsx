import { useSiteData } from '../../context/SiteDataContext';

export function FloatingWhatsAppButton() {
  const { whatsappUrl } = useSiteData();

  if (!whatsappUrl) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 group">
      {/* Hover / Focus Tooltip */}
      <span
        role="tooltip"
        className="pointer-events-none hidden sm:inline-flex items-center rounded-lg bg-[#061A3A] text-white border border-[#087BFF]/40 px-3 py-1.5 text-xs font-semibold shadow-lg whitespace-nowrap absolute right-full mr-3 top-1/2 -translate-y-1/2 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-150"
      >
        Chat with Us
      </span>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Us on WhatsApp"
        title="Chat with Us"
        className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_-6px_rgba(37,211,102,0.65)] ring-2 ring-white hover:bg-[#1EB958] hover:scale-105 active:scale-95 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BFF]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping motion-reduce:animate-none"
        />

        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
          className="relative h-6 w-6 sm:h-7 sm:w-7"
        >
          <path d="M16.002 2.667C8.638 2.667 2.667 8.637 2.667 16c0 2.353.615 4.648 1.785 6.67L2.667 29.333l6.835-1.792A13.276 13.276 0 0 0 16.002 29.333C23.364 29.333 29.333 23.363 29.333 16S23.364 2.667 16.002 2.667Zm7.772 18.885c-.329.927-1.622 1.698-2.664 1.922-.71.15-1.637.27-4.758-1.023-3.994-1.655-6.566-5.717-6.766-5.981-.191-.264-1.613-2.148-1.613-4.097 0-1.949.99-2.898 1.389-3.307.329-.336.87-.489 1.389-.489.168 0 .319.008.455.015.399.017.599.041.862.669.329.79 1.129 2.747 1.225 2.948.097.2.194.47.064.734-.12.27-.226.39-.426.621-.2.23-.39.406-.59.653-.183.214-.389.444-.159.844.23.399 1.024 1.685 2.196 2.727 1.509 1.343 2.733 1.771 3.182 1.958.329.14.722.108.962-.147.305-.33.681-.877 1.064-1.416.27-.381.612-.429.972-.293.366.129 2.305 1.087 2.704 1.285.399.199.662.295.758.463.097.168.097.961-.232 1.888Z" />
        </svg>
      </a>
    </div>
  );
}
