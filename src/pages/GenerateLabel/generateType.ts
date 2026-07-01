export interface DownloadUrls {
  labels?: string;
  labels_only?: string;
  report?: string;
}

export interface CustomPlaceholderProps {
  count: number;
}

export interface ProcessStatus {
  process_id: number;
  processed?: number;
  total?: number;
  completed?: boolean;
  status?: string;
  download_url?: string;
}