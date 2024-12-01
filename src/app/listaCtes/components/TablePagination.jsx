import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export function TablePagination({ 
  currentPage, 
  totalPages, 
  onPageChange,
  siblingsCount = 1
}) {
  const validTotalPages = Math.max(1, totalPages);
  const validCurrentPage = Math.min(Math.max(1, currentPage), validTotalPages);

  const pages = [];
  const leftSiblingIndex = Math.max(validCurrentPage - siblingsCount, 1);
  const rightSiblingIndex = Math.min(validCurrentPage + siblingsCount, validTotalPages);

  if (leftSiblingIndex > 1) {
    pages.push(1);
    if (leftSiblingIndex > 2) {
      pages.push('...');
    }
  }

  for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
    pages.push(i);
  }

  if (rightSiblingIndex < validTotalPages) {
    if (rightSiblingIndex < validTotalPages - 1) {
      pages.push('...');
    }
    pages.push(validTotalPages);
  }

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= validTotalPages) {
      onPageChange(newPage);
    }
  };

  if (validTotalPages <= 1) {
    return null;
  }

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious 
            onClick={() => handlePageChange(validCurrentPage - 1)}
            disabled={validCurrentPage === 1}
          />
        </PaginationItem>

        {pages.map((page, index) => (
          <PaginationItem key={index}>
            {page === '...' ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                isActive={page === validCurrentPage}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext
            onClick={() => handlePageChange(validCurrentPage + 1)}
            disabled={validCurrentPage === validTotalPages}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
} 