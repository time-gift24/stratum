import { SiteNavbar } from "@/components/stratum-ui/site-navbar"

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <SiteNavbar />
      {children}
    </>
  )
}
