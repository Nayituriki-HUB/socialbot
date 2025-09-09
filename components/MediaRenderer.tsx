import React, { useRef } from 'react';
import { MediaContent } from '../types';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { marked } from 'marked';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

interface MediaRendererProps {
  media: MediaContent;
}

const DownloadButton: React.FC<{ onClick: () => void, disabled?: boolean }> = ({ onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className="absolute top-2 right-2 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Download"
    >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
    </button>
);

const MediaContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="mt-3 bg-gray-900/50 rounded-lg overflow-hidden relative">{children}</div>
);

const LoadingSpinner: React.FC<{ text: string }> = ({ text }) => (
    <div className="flex flex-col items-center justify-center p-8 text-center">
        <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-3 text-sm text-gray-300">{text}</p>
    </div>
);

const ErrorDisplay: React.FC<{ message: string }> = ({ message }) => (
    <div className="p-4 text-center bg-red-900/50 text-red-200">
        <p className="font-semibold">Error</p>
        <p className="text-sm">{message}</p>
    </div>
);


const MediaRenderer: React.FC<MediaRendererProps> = ({ media }) => {
    const chartRef = useRef<ChartJS>(null);
    const pdfRef = useRef<HTMLDivElement>(null);
    
    const handleDownloadImage = () => {
        const link = document.createElement('a');
        link.href = media.data;
        link.download = `${media.prompt?.substring(0, 20) || 'download'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleDownloadVideo = async () => {
        if (!media.data || !process.env.API_KEY) return;
        try {
            const response = await fetch(`${media.data}&key=${process.env.API_KEY}`);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${media.prompt?.substring(0, 20) || 'download'}.mp4`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Video download failed:", error);
            alert("Failed to download video.");
        }
    };
    
    const handleDownloadChart = () => {
        if (chartRef.current) {
            const link = document.createElement('a');
            link.href = chartRef.current.toBase64Image();
            link.download = 'chart.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleDownloadPdf = async () => {
        if (pdfRef.current) {
            const canvas = await html2canvas(pdfRef.current, { backgroundColor: '#1f2937' });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 0;
            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            pdf.save('document.pdf');
        }
    };

    if (media.status === 'loading') {
        return <MediaContainer><LoadingSpinner text={`Generating your ${media.type}...`} /></MediaContainer>;
    }

    if (media.status === 'error') {
        return <MediaContainer><ErrorDisplay message={media.data || `Could not generate ${media.type}.`} /></MediaContainer>;
    }

    switch (media.type) {
        case 'image':
            return (
                <MediaContainer>
                    <img src={media.data} alt={media.prompt} className="w-full h-auto object-contain" />
                    <DownloadButton onClick={handleDownloadImage} />
                </MediaContainer>
            );
        case 'video':
            return (
                <MediaContainer>
                    <video src={`${media.data}&key=${process.env.API_KEY}`} controls className="w-full h-auto" />
                    <DownloadButton onClick={handleDownloadVideo} />
                </MediaContainer>
            );
        case 'graph':
            const options = { responsive: true, plugins: { legend: { position: 'top' as const } }, scales: { y: { ticks: { color: '#d1d5db' }}, x: { ticks: { color: '#d1d5db' }}}};
            const chartData = {
                labels: media.data.labels,
                datasets: media.data.datasets.map((ds: any) => ({ ...ds,
                    backgroundColor: 'rgba(79, 70, 229, 0.8)',
                    borderColor: 'rgba(99, 102, 241, 1)',
                })),
            };
            return (
                <MediaContainer>
                    <div className="bg-gray-800 p-2 rounded-lg">
                        {media.data.type === 'bar' ? <Bar ref={chartRef} options={options} data={chartData} /> : <Line ref={chartRef} options={options} data={chartData} />}
                    </div>
                    <DownloadButton onClick={handleDownloadChart} />
                </MediaContainer>
            );
        case 'map':
            const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(media.data)}&output=embed&key=${process.env.API_KEY}`;
            return (
                <MediaContainer>
                    <iframe src={mapUrl} width="100%" height="300" style={{ border: 0 }} allowFullScreen={false} loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
                </MediaContainer>
            );
        case 'pdf':
             const htmlContent = marked.parse(media.data);
            return (
                <MediaContainer>
                    <div className="relative p-4">
                        <div ref={pdfRef} className="prose prose-invert prose-sm max-w-none bg-gray-800 p-4 rounded-md">
                           <div dangerouslySetInnerHTML={{ __html: htmlContent as string }} />
                        </div>
                         <DownloadButton onClick={handleDownloadPdf} />
                    </div>
                </MediaContainer>
            );
        default:
            return null;
    }
};

export default MediaRenderer;
