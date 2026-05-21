import { ScanReport } from "@/components/ScanReport";

type ScanPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ScanPage({ params }: ScanPageProps) {
  const { id } = await params;
  return <ScanReport scanId={id} />;
}
