import { redirect } from 'next/navigation';

export default function Home() {
  const mapId = crypto.randomUUID();
  redirect(`/map/${mapId}`);
}
