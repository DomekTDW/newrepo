import MindMapEditor from '@/components/mind-map/mind-map-editor';

interface PageProps {
    params: Promise<{ mapId: string }>;
}

export default async function MapPage(props: PageProps) {
    const params = await props.params;
    const { mapId } = params;
    return <MindMapEditor mapId={mapId} />;
}
