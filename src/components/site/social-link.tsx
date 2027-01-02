interface SocialLinkProps {
  href: string;
  title: string;
  children: React.ReactNode;
}

export function SocialLink({ href, title, children }: SocialLinkProps) {
  return (
    <a
      href={href}
      className="link link-hover flex flex-col items-center justify-center bg-transparent rounded-sm p-2 hover:bg-neutral transition-colors tooltip"
      data-tip={title}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
