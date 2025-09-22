import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { apiCall } from '../../services/api';
import Header from '../../components/Header';

export default function FilePlayer() {
    const { fileId } = useParams();
    const [fileUrl, setFileUrl] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchFileUrl = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const response = await apiCall(`/content/${fileId}`);
                setFileUrl(`${response.url}#toolbar=0`);
            } catch (err) {
                setError("فشل في تحميل الملف. يرجى المحاولة مرة أخرى.");
                console.error("Error fetching file URL:", err);
            } finally {
                setIsLoading(false);
            }
        };

        if (fileId) {
            fetchFileUrl();
        }
    }, [fileId]);

    if (isLoading) return <div className="text-center p-10">جاري تحميل الملف...</div>;
    if (error) return <div className="text-center p-10 text-red-600">خطأ: {error}</div>;

    return (
        <div className="flex flex-col h-screen bg-gray-100">
            <Header showBackButton title="عرض الملف" />
            <main className="flex-grow container mx-auto p-2 sm:p-4 w-full">
                <iframe 
                    key={fileUrl}
                    src={fileUrl}
                    className="w-full h-full border-2 border-gray-200 rounded-lg" 
                    title="File Viewer"
                >
                </iframe>
            </main>
        </div>
    );
}