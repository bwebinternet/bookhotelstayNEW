import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"

export function HotelCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col md:flex-row">
        <Skeleton className="w-full md:w-80 h-56" />
        <div className="flex-1 p-5">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2 mt-2" />
          <div className="flex items-center gap-2 mt-3">
            <Skeleton className="h-8 w-10" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex items-center gap-3 mt-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-8 w-8 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-20 w-full mt-4 rounded-lg" />
          <div className="flex items-end justify-between mt-4 pt-4">
            <div>
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-8 w-24 mt-1" />
            </div>
            <Skeleton className="h-11 w-28" />
          </div>
        </div>
      </div>
    </Card>
  )
}

export function HotelListSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3, 4].map((i) => (
        <HotelCardSkeleton key={i} />
      ))}
    </div>
  )
}