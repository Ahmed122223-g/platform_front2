// src/pages/PaymentPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseDetails } from '../services/course.service';
import { apiCall } from '../services/api'; 
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import Header from '../components/Header';
import { useModal } from '../context/ModalContext';

export default function PaymentPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { showModal } = useModal();
    const [course, setCourse] = useState(null);
    const [{ isPending }] = usePayPalScriptReducer();

    useEffect(() => {
        getCourseDetails(courseId).then(setCourse);
    }, [courseId]);

    const createOrder = async (data, actions) => {
        try {
            const response = await apiCall('/payments/create-paypal-order', 'POST', { course_id: courseId });
            return response.orderID;
        } catch (error) {
            showModal({type: 'error', title: 'خطأ', message: 'فشل في إنشاء طلب الدفع.'});
            return null;
        }
    };

    const onApprove = async (data, actions) => {
        try {
            await apiCall('/payments/capture-paypal-order', 'POST', { orderID: data.orderID, course_id: courseId });
            showModal({type: 'success', title: 'نجاح', message: 'تم الاشتراك بنجاح!'});
            navigate(`/course/${courseId}/content`);
        } catch (error) {
            showModal({type: 'error', title: 'خطأ', message: 'فشل في تأكيد عملية الدفع.'});
        }
    };
    
    const handleOoredooPayment = async () => {
        try {
            const response = await apiCall('/payments/create-ooredoo-order', 'POST', { course_id: courseId });
            if (response.redirect_url) {
                window.location.href = response.redirect_url;
            } else {
                showModal({type: 'error', title: 'خطأ', message: 'لم يتم استلام رابط صالح للدفع.'});
            }
        } catch (error) {
            showModal({type: 'error', title: 'خطأ', message: error.message});
        }
    };

    if (!course) return <div>جاري التحميل...</div>;
    if (isPending) return <div>جاري تحميل أزرار الدفع...</div>;

    return (
        <div>
            <Header showBackButton title="إتمام الاشتراك" />
            <main className="container mx-auto p-4 card max-w-lg">
                <h1 className="text-2xl font-bold">الاشتراك في: {course.title}</h1>
               <p className="text-lg sm:text-xl my-4">السعر النهائي: <span className="font-bold">{course.price}$</span></p>
                <p className="text-sm text-gray-500 mb-6">اختر طريقة الدفع المفضلة لديك.</p>
                
                <div className="flex flex-col gap-4">
                    <PayPalButtons 
                        style={{ layout: "vertical" }}
                        createOrder={createOrder}
                        onApprove={onApprove}
                    />

                    <button onClick={handleOoredooPayment} className="btn-primary bg-red-600 hover:bg-red-700 w-full">
                        الدفع عبر Ooredoo Money
                    </button>
                </div>
            </main>
        </div>
    );
}