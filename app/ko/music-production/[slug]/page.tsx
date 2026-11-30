import { MusicProject, musicPageParams } from '../../../components/portfolio-project';

export const dynamic = 'force-static';
export function generateStaticParams() { return musicPageParams(); }

export default function Page({ params }: { params: { slug: string } }) {
  return <MusicProject slug={params.slug} locale="ko"/>;
}
