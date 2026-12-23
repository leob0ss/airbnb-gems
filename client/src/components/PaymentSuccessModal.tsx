import { Check } from "lucide-react";

interface PaymentSuccessModalProps {
  onClose: () => void;
}

export default function PaymentSuccessModal({
  onClose,
}: PaymentSuccessModalProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative bg-background rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 fade-in duration-200">
        <div className="p-8 pt-10">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#FF385C]/10">
            <Check className="h-6 w-6 text-[#FF385C]" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2 text-center">
            You're in
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6 text-center">
            Lifetime access is unlocked. Search as many times as you like.
          </p>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            Keep browsing
          </button>
        </div>
      </div>
    </div>
  );
}
