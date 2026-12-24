import { PageLoader } from "@/components/page-loader"

// Kept off routes that call notFound(), because a streamed loader turns their 404 status into 200.
export default function Loading() {
  return <PageLoader />
}
