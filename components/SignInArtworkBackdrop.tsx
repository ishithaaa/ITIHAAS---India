import Image from "next/image";

export default function SignInArtworkBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Image
        src="/signin-elephant-textile.png"
        alt=""
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#3D0818]/60 via-[#4A0D20]/15 to-[#3D0818]/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#4A0D20]/25 via-transparent to-[#4A0D20]/15" />
    </div>
  );
}
