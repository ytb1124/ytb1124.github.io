import { PortfolioProject, projectPageParams } from '../../../components/portfolio-project';

export const dynamic = 'force-static';
export function generateStaticParams() { return projectPageParams(); }

export default function Page({ params }: { params: { slug: string } }) {
  return <PortfolioProject slug={params.slug} locale="ko"/>;
}
