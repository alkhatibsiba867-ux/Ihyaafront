import React, { useState } from 'react';

const Login = () => {
const [openTypes, setOpenTypes] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // اختيار داخل مستطيل تسجيل الدخول
  const [selectedType, setSelectedType] = useState();
  const [publisherApproved, setPublisherApproved] = useState(false);
  const [showTypeMenu, setShowTypeMenu] = useState(false);

  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({
    usernameOrEmail: '',
    password: '',
    confirmPassword: '',
  });

const validateUsername = (value) => {
  const input = value.trim();

  // 1) لازم يكون في إدخال
  if (input === '') {
    return '⚠️ يرجى إدخال اسم المستخدم أو البريد الإلكتروني';
  }

  // 2) إذا كان إيميل
  if (input.includes('@')) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(input)) {
      return '⚠️ البريد الإلكتروني غير صالح';
    }

    return '';
  }

  // 3) اسم المستخدم (يسمح بحروف + مسافات بين الكلمات)
  const nameRegex = /^[a-zA-Zء-ي]+(\s[a-zA-Zء-ي]+)+$/;

  if (!nameRegex.test(input)) {
    return '⚠️ الاسم لازم يكون اسم وكنية ويمكن استخدام المسافات بينهما فقط';
  }

  // 4) منع المسافات الزائدة
  if (input.includes('  ')) {
    return '⚠️ لا يُسمح بمسافات متكررة';
  }

  // 5) شرط طول الاسم
  if (input.length < 5) {
    return '⚠️ الاسم قصير جداً';
  }

  return '';
};

  // تحقق كلمة المرور
  const validatePassword = (value) => {

    if (value.trim() === '') {
      return '⚠️ هون غلط، كلمة المرور فارغة';
    }

    if (value.length < 6) {
      return '⚠️ هون غلط، كلمة المرور ضعيفة';
    }

    return '';
  };

  // تسجيل الدخول والخروج
 const handleSubmit = (e) => {

  e.preventDefault();

  // تسجيل الخروج
 if (isLoggedIn) {
  setIsLoggedIn(false);

  setFormData({
    usernameOrEmail: '',
    password: '',
    confirmPassword: '',
  });

  setErrors({
    usernameOrEmail: '',
    password: '',
    confirmPassword: '',
  });

  setSelectedType('مسجل');

  setShowTypeMenu(false);
  setOpenTypes(false);
  setShowPass(false); // مهم جداً

  alert('تم تسجيل الخروج 👋');
  return;
}
  // تحقق الحقول
  const usernameError =
    validateUsername(formData.usernameOrEmail);

  const passwordError =
    validatePassword(formData.password);

  let confirmError = '';

  if (formData.confirmPassword.trim() === '') {

    confirmError =
      '⚠️ هون غلط، يرجى تأكيد كلمة المرور';

  } else if (
    formData.password !==
    formData.confirmPassword
  ) {

    confirmError =
      '⚠️ هون غلط، كلمتا المرور غير متطابقتين';
  }

  setErrors({
    usernameOrEmail: usernameError,
    password: passwordError,
    confirmPassword: confirmError,
  });

  // وقف إذا في أخطاء
  if (
    usernameError ||
    passwordError ||
    confirmError
  ) {
    return;
  }

  // إذا ناشر ولم تتم الموافقة
  if (
    selectedType === 'ناشر' &&
    !publisherApproved
  ) {

    alert(`
تم إرسال طلبك إلى الأدمن ⏳
بانتظار الموافقة حتى تتمكن من النشر أو التعديل أو الحذف
    `);

    return;
  }

  // تسجيل الدخول
  setIsLoggedIn(true);

  alert(`
تم تسجيل الدخول بنجاح كـ ${selectedType} ✅
  `);

  console.log({
    ...formData,
    selectedType,
  });
};

  const styles = {
    typeIconWrapper: {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '25px',
  justifyContent: 'center',
},

typeIconBtn: {
  width: '90px',
  height: '50px',
  borderRadius: '12px',
  border: '2px solid #4a5d21',
  backgroundColor: '#e6d5b8',
  color: '#4a5d21',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: '0.3s',
  gap: '6px',
},
    pageContainer: {
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      paddingTop: '100px',
    
      margin: 0,
      fontFamily: 'Arial, sans-serif',
      boxSizing: 'border-box',
    },

    loginBox: {
      width: '92%',
      maxWidth: '1050px',
      padding: '0 10px',
      direction: 'rtl',
    },

    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px',
      marginBottom: '60px',
      flexWrap: 'wrap',
    },

    title: {
      fontSize: 'clamp(24px, 5vw, 32px)',
      color: '#333',
      margin: 0,
      fontWeight: '500',
      textAlign: 'center',
    },

    iconCircle: {
      width: '95px',
      height: '85px',
      border: '5px solid #333',
      borderRadius: '50%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },

    inputWrapper: {
      marginBottom: '35px',
    },

    label: {
      display: 'block',
      fontSize: 'clamp(15px, 4vw, 20px)',
      marginBottom: '15px',
      color: '#333',
    },

    greenInput: {
      width: '100%',
      minHeight: '55px',
      height: '55px',
      border: 'none',
      borderRadius: '12px',
      padding: '0 20px',
      color: 'white',
      fontSize: '16px',
      outline: 'none',
      boxSizing: 'border-box',
      backgroundColor: 'rgba(92, 112, 42, 0.92)',
      transition: '0.3s',
    },

    submitButton: {
      width: '100%',
      height: '55px',
      backgroundColor: '#e6d5b8',
      border: '5px solid #4a5d21',
      borderRadius: '12px',color: '#4a5d21',
      fontSize: 'clamp(18px, 4vw, 22px)',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '80px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0 20px',
      marginBottom: '40px',
    },

    passwordContainer: {
      position: 'relative',
    },

    eyeIcon: {
      position: 'absolute',
      left: '18px',
      top: '50%',
      transform: 'translateY(-50%)',
      cursor: 'pointer',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
    },

    errorText: {
      color: '#b58900',
      marginTop: '10px',
      fontSize: '15px',
      fontWeight: '600',
    },

    selectInsideButton: {
      backgroundColor: 'transparent',
      border: 'none',
      color: isLoggedIn ? 'white' : '#4a5d21',
      fontSize: '17px',
      fontWeight: '600',
      cursor: 'pointer',
      outline: 'none',
    },
  };

  return (

    <div style={styles.pageContainer}>

      <style>
        {`
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus,
          input:-webkit-autofill:active {
            -webkit-box-shadow: 0 0 0 50px rgba(92, 112, 42, 0.92) inset !important;
            -webkit-text-fill-color: white !important;
            transition: background-color 5000s ease-in-out 0s;
          }

          input::placeholder {
            color: rgba(255,255,255,0.75);
          }

          @media (max-width: 600px) {

            body {
              overflow-x: hidden;
            }

            input {
              font-size: 16px !important;
            }
          }
        `}
      </style>

      <div style={styles.loginBox}>

        {/* الهيدر */}
        <div style={styles.header}>

          <h1 style={styles.title}>
            {isLoggedIn
              ? 'تم تسجيل الدخول'
              : 'تسجيل الدخول'}
          </h1>

          <div style={styles.iconCircle}>

  {selectedType === 'ناشر' ? (

    // أيقونة ناشر
    <svg
      width="42"
      height="42"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#333"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>

  ) : (

    // أيقونة مستخدم
    <svg
      width="42"
      height="42"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#333"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19c0-3.5 3-6 7-6s7 2.5 7 6" />
    </svg>

  )}

</div>

        </div>

        <form onSubmit={handleSubmit}>

          {/* اسم المستخدم */}
          <div style={styles.inputWrapper}>

            <label style={styles.label}>
              اسم المستخدم او البريد الالكتروني:
            </label>

            <input
              type="text"
              required
              placeholder="ادخل اسم المستخدم أو البريد"

              style={{
                ...styles.greenInput,

                backgroundColor:
                  errors.usernameOrEmail
                    ? 'rgba(180, 150, 40, 0.95)'
                    : isLoggedIn
                    ? 'rgba(60, 80, 25, 0.95)'
                    : 'rgba(92, 112, 42, 0.92)',
              }}

              value={formData.usernameOrEmail}

              onChange={(e) => {

                const value = e.target.value;

                setFormData({
                  ...formData,
                  usernameOrEmail: value,
                });

                setErrors({
                  ...errors,

                  usernameOrEmail:
                    validateUsername(value),
                });
              }}
            />

            {errors.usernameOrEmail && (

              <div style={styles.errorText}>
                {errors.usernameOrEmail}
              </div>

            )}

          </div>

          {/* كلمة المرور */}
          <div style={styles.inputWrapper}>

            <label style={styles.label}>
              كلمة المرور:
            </label>

            <div style={styles.passwordContainer}>

              <input
                type={showPass ? 'text' : 'password'}required
                placeholder="ادخل كلمة المرور"

                style={{
                  ...styles.greenInput,

                  backgroundColor:
                    errors.password
                      ? 'rgba(180, 150, 40, 0.95)'
                      : isLoggedIn
                      ? 'rgba(60, 80, 25, 0.95)'
                      : 'rgba(92, 112, 42, 0.92)',
                }}

                value={formData.password}

                onChange={(e) => {

                  const value = e.target.value;

                  setFormData({
                    ...formData,
                    password: value,
                  });

                  setErrors({
                    ...errors,

                    password:
                      validatePassword(value),
                  });
                }}
              />

              {/* العين */}
              <div
                style={styles.eyeIcon}
                onClick={() =>
                  setShowPass(!showPass)
                }
              >

                {showPass ? (

                  // العين مفتوحة
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>

                ) : (

                  // العين مغلقة
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>

                )}

              </div>

            </div>

            {errors.password && (
              <div style={styles.errorText}>
                {errors.password}
              </div>
            )}

          </div>

          {/* تأكيد كلمة المرور */}
          <div style={styles.inputWrapper}>

            <label style={styles.label}>
              تأكيد كلمة المرور:
            </label>

            <div style={styles.passwordContainer}>

              <input
                type={showPass ? 'text' : 'password'}
                required
                placeholder="اعد كتابة كلمة المرور"

                style={{
                  ...styles.greenInput,

                  backgroundColor:
                    errors.confirmPassword
                      ? 'rgba(180, 150, 40, 0.95)'
                      : isLoggedIn
                      ? 'rgba(60, 80, 25, 0.95)'
                      : 'rgba(92, 112, 42, 0.92)',
                }}

                value={formData.confirmPassword}

                onChange={(e) => {

                  const value = e.target.value;

                  setFormData({
                    ...formData,
                    confirmPassword: value,
                  });

                  setErrors({
                    ...errors,

                    confirmPassword:
                      formData.password !== value
                        ? '⚠️ هون غلط، كلمتا المرور غير متطابقتين'
                        : '',
                  });
                }}
              />

              {/* العين */}
              <div
                style={styles.eyeIcon}
                onClick={() =>
                  setShowPass(!showPass)
                }
              >

                {showPass ? (<svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>

                ) : (

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>

                )}

              </div>

            </div>

            {errors.confirmPassword && (
              <div style={styles.errorText}>
                {errors.confirmPassword}
              </div>
            )}

          </div>
          
{/* نوع الحساب (أيقونة تبديل) */}
{/* نوع الحساب (أيقونة تبديل) */}
{/* اختيار نوع الحساب */}


 {/* اختيار نوع الحساب */}


  

  {/* الزر الرئيسي */}


  {/* القائمة */}
  {openTypes && (
    <div
      style={{
        marginTop: '10px',
        display: 'flex',
        gap: '10px',
      }}
    >

      {/* زر مسجل */}
      <button
        type="button"
        onClick={() => {
          setSelectedType('مسجل');
          setOpenTypes(false);
        }}
        style={{
          ...styles.typeIconBtn,
          backgroundColor:
            selectedType === 'مسجل'
              ? '#4a5d21'
              : '#e6d5b8',

          color:
            selectedType === 'مسجل'
              ? 'white'
              : '#4a5d21',
        }}
      >
        👤 مسجل
      </button>

      {/* زر ناشر */}
      <button
        type="button"
        onClick={() => {
          setSelectedType('ناشر');
          setOpenTypes(false);
        }}
        style={{
          ...styles.typeIconBtn,
          backgroundColor:
            selectedType === 'ناشر'
              ? '#4a5d21'
              : '#e6d5b8',

          color:
            selectedType === 'ناشر'
              ? 'white'
              : '#4a5d21',
        }}
      >
        ✍️ ناشر
      </button>

    </div>
  )}

  {selectedType === 'ناشر' && (
    <div style={styles.errorText}>
      حساب الناشر يحتاج موافقة الأدمن للنشر أو التعديل أو الحذف
    </div>
  )}



  

{/* عرض الصلاحيات */}

{isLoggedIn && selectedType === 'مسجل' && (

  <div style={styles.errorText}>
    صلاحياتك: إضافة تعليق أو إضافة للقضية فقط
  </div>

)}

{isLoggedIn &&
 selectedType === 'ناشر' &&
 publisherApproved && (

  <div style={styles.errorText}>
    صلاحياتك: نشر وتعديل وحذف المحتوى
  </div>

)}
          {/* زر الدخول */}
         <div style={{ position: 'relative' }}>

  {/* زر تسجيل الدخول */}
  <button
onClick={(e) => {
  if (isLoggedIn) {
    handleSubmit(e); // هذا هو تسجيل الخروج
  } else {
    setShowTypeMenu(true);
  }
}}
  style={{
    ...styles.submitButton,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '6px',
    backgroundColor: isLoggedIn ? '#2f4012' : '#e6d5b8',
    color: isLoggedIn ? 'white' : '#4a5d21',
  }}
>
  <span>
    {isLoggedIn ? 'تسجيل الخروج' : 'تسجيل الدخول'}
  </span>
</button>

  {/* القائمة المنسدلة */}
  {showTypeMenu && !isLoggedIn && (

    <div
      style={{
        position: 'absolute',
        top: '70px',
        width: '100%',
        background: '#fff',
        border: '2px solid #4a5d21',
        borderRadius: '12px',
        overflow: 'hidden',
        zIndex: 100,
      }}
    >

      {/* مسجل */}
      <button
        type="button"
        onClick={(e) => {
          setSelectedType('مسجل');
          setShowTypeMenu(false);
          handleSubmit(e);
        }}
        style={{
          width: '100%',
          padding: '16px',
          border: 'none',
          cursor: 'pointer',
          background: '#e6d5b8',
          color: '#4a5d21',
          fontSize: '18px',
        }}
      >
        👤 مسجل
      </button>

      {/* ناشر */}
      <button
        type="button"
        onClick={(e) => {
          setSelectedType('ناشر');
          setShowTypeMenu(false);
          handleSubmit(e);
        }}
        style={{
          width: '100%',
          padding: '16px',
          border: 'none',
          borderTop: '1px solid #ccc',
          cursor: 'pointer',
          background: '#f3ead7',
          color: '#4a5d21',
          fontSize: '18px',
        }}
      >
        ✍️ ناشر
      </button>

    </div>

  )}

</div>
        </form>

      </div>

    </div>
  );
};

export default Login;