import { Photo } from "@/components/ui/Photo";
import { photoForType } from "@/content/images";

/** Same as MediaPlaceholder, importable from client components. */
export function MediaPlaceholderClient({ type, label }: { type: string; label: string }) {
  return (
    <div className="absolute inset-0">
      <Photo slot={photoForType(type)} alt="" label="none" sizes="(min-width: 1024px) 66vw, 100vw" />
      <span className="absolute bottom-4 left-4 rounded-full bg-forest-deep/75 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm">
        Representative image · {label}
      </span>
    </div>
  );
}
