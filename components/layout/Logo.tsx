import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex w-fit">
      <Image
        src="/logo.png"
        alt="JobPilot"
        width={124}
        height={42}
        loading="eager"
        unoptimized
      />
    </Link>
  );
}
