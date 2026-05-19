import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      closeButton
      richColors={false}
      theme="dark"
      toastOptions={{
        classNames: {
          toast:
            "group toast instant-toast group-[.toaster]:border-border/70 group-[.toaster]:bg-card/92 group-[.toaster]:text-foreground group-[.toaster]:shadow-card-soft group-[.toaster]:backdrop-blur-xl",
          title: "group-[.toast]:font-semibold group-[.toast]:tracking-tight",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:rounded-md group-[.toast]:bg-gradient-primary group-[.toast]:text-primary-foreground group-[.toast]:shadow-glow",
          cancelButton:
            "group-[.toast]:rounded-md group-[.toast]:border group-[.toast]:border-border/70 group-[.toast]:bg-background/60 group-[.toast]:text-muted-foreground",
          closeButton:
            "group-[.toast]:border-border/70 group-[.toast]:bg-background/80 group-[.toast]:text-muted-foreground group-[.toast]:transition-premium hover:group-[.toast]:border-primary/45 hover:group-[.toast]:text-foreground",
          success:
            "group-[.toaster]:border-emerald-400/30 group-[.toaster]:bg-[oklch(0.18_0.04_286_/_0.94)]",
          error:
            "group-[.toaster]:border-rose-400/35 group-[.toaster]:bg-[oklch(0.18_0.04_286_/_0.94)]",
          info: "group-[.toaster]:border-cyan-400/30 group-[.toaster]:bg-[oklch(0.18_0.04_286_/_0.94)]",
          warning:
            "group-[.toaster]:border-amber-300/35 group-[.toaster]:bg-[oklch(0.18_0.04_286_/_0.94)]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
