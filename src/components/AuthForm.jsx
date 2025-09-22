import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDeviceId } from '../utils/deviceAuth';
import useAuthStore from '../store/authStore';

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', grade: '',
    password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuthStore();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'البريد الإلكتروني مطلوب';
    if (!formData.password) newErrors.password = 'كلمة المرور مطلوبة';
    if (!isLogin) {
      if (!formData.firstName) newErrors.firstName = 'الاسم الأول مطلوب';
      if (!formData.lastName) newErrors.lastName = 'الاسم الأخير مطلوب';
      if (!formData.phone) newErrors.phone = 'رقم الهاتف مطلوب';
      if (!formData.grade) newErrors.grade = 'الفصل الدراسي مطلوب';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'كلمات المرور غير متطابقة';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setErrors({});

    try {
      const deviceId = getDeviceId();
      let loggedInUser;
      
      if (isLogin) {
        loggedInUser = await login(formData.email, formData.password, deviceId);
      } else {
        const newUserData = {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          grade: formData.grade,
          password: formData.password,
        };
        loggedInUser = await register(newUserData, deviceId);
      }
      
      if (loggedInUser && loggedInUser.user_type) {
        if (loggedInUser.user_type === 'teacher') {
          navigate('/teacher/dashboard');
        } else {
          navigate('/student/dashboard');
        }
      } else {
        throw new Error('فشل في الحصول على بيانات المستخدم بعد تسجيل الدخول.');
      }

    } catch (error) {
      setErrors({ general: error.message || 'حدث خطأ في العملية' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-bold text-center mb-6">
        {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input 
                name="firstName" 
                placeholder="الاسم الأول"
                value={formData.firstName}
                onChange={handleInputChange}
                className="input-field"
              />
              <input 
                name="lastName" 
                placeholder="الاسم الأخير"
                value={formData.lastName}
                onChange={handleInputChange}
                className="input-field"
              />
            </div>
            <input name="phone" type="tel" placeholder="رقم الهاتف" value={formData.phone} onChange={handleInputChange} className="input-field" />
            <select name="grade" value={formData.grade} onChange={handleInputChange} className="input-field">
              <option value="">اختر الفصل الدراسي</option>
              <option value="العاشر">العاشر</option>
              <option value="الحادي عشر">الحادي عشر</option>
              <option value="الثاني عشر">الثاني عشر</option>
            </select>
          </>
        )}
        <input name="email" type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={handleInputChange} className="input-field" />
        <input name="password" type="password" placeholder="كلمة المرور" value={formData.password} onChange={handleInputChange} className="input-field" />
        {!isLogin && (
          <input name="confirmPassword" type="password" placeholder="تأكيد كلمة المرور" value={formData.confirmPassword} onChange={handleInputChange} className="input-field" />
        )}
        {Object.values(errors).map((error, i) => error && <p key={i} className="text-red-500 text-sm text-center">{error}</p>)}
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'جاري التحميل...' : (isLogin ? 'تسجيل الدخول' : 'إنشاء الحساب')}
        </button>
      </form>
      <div className="text-center mt-6">
        <button onClick={() => setIsLogin(!isLogin)} className="text-blue-600 hover:underline">
          {isLogin ? 'ليس لديك حساب؟ إنشاء حساب' : 'لديك حساب؟ تسجيل الدخول'}
        </button>
      </div>
    </div>
  );
}