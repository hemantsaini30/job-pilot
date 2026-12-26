import Image from "next/image";
import Link from "next/link";

const SIZES = {
  small: { width: 83, height: 28 },
  default: { width: 124, height: 42 },
  large: { width: 148, height: 50 },
};

type Props = {
  size?: keyof typeof SIZES;
};

export function Logo({ size = "default" }: Props) {
  return (
    <Link href="/" className="flex w-fit">
      <Image
        src="/logo.png"
        alt="JobPilot"
        {...SIZES[size]}
        loading="eager"
        unoptimized
      />
    </Link>
  );
}
