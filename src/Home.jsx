import React from 'react'
import'./App.css';

import { Link } from 'react-router-dom';
import { FaFacebook , FaInstagram , FaLinkedin  ,FaWhatsapp } from "react-icons/fa";
import logo from './assets/logo.png';

import bigbook from './assets/bigbook.png';
import ehyaa from './assets/ehyaa.png';


  function Home() {
  return (

    
<div className="home-cntainer">







<div className="hearo-section">
  <div className="hero-content">
<img  className='hero-title'    src={ehyaa} alt="ehyaa" />
<img   className='.hero-book'   src={bigbook} alt="book" />

</div>
</div>





<div className="card-section">










<div className="line">

<div className="features-section">

<div className="featurs-card">


<div className="card-headr">
  <span></span>
  <h3>خريطة المعرض</h3>
</div>

<div className="class-budy">
  <p> استكشف المعرض وحدد وجهتك بدقة</p>
   <Link to="/map">
  <button className='card-btn'>عرض المزيد</button>
</Link>
</div>
</div>
</div>




<div className="features-section">

<div className="featurs-card">


<div className="card-headr">
  <span></span>
  <h3>ابحث عن كتابك</h3>
</div>

<div className="class-budy">
  <p>ابحث عن كل ما تفضل من كتب أو كتاب أو دور نشر</p>
   <Link to="/books">
    <button className='card-btn'> عرض المزيد</button>
    </Link>
</div>
</div>
</div>
  
</div>












<div className="line">

<div className="features-section">

<div className="featurs-card">


<div className="card-headr">
  <span></span>
  <h3>كتب قد تعجبك</h3>
</div>

<div className="class-budy">
  <p> اكتشف قائمة مخصصة من الكتب التي تلامس اهتماماتك</p>
 <Link to="/books">
    <button className='card-btn'> عرض المزيد</button>
    </Link>
</div>
</div>
</div>




<div className="features-section">

<div className="featurs-card">


<div className="card-headr">
  <span></span>
  <h3>الأنشطة الثقافية</h3>
</div>

<div className="class-budy">
  <p> تصفح جدول الندوات واحجز مقعدك في فعاليتك المفضلة</p>
 <Link to="/events">
    <button className='card-btn'> عرض المزيد</button>
    </Link>
</div>
</div>
</div>
  
</div>










<div className="line">

<div className="features-section">

<div className="featurs-card">


<div className="card-headr">
  <span></span>
  <h3>دور النشر</h3>
</div>

<div className="class-budy">
  <p> تعرف على الناشرين المشاركين واستعرض أحدث اصداراتهم ومواقع أجنحتهم</p>
   <Link to="/publishers">
    <button className='card-btn'> عرض المزيد</button>
     </Link>
</div>
</div>
</div>
 



<div className="features-section">

<div className="featurs-card">


<div className="card-headr">
  <span></span>
  <h3>الملف الشخصي</h3>
</div>

<div className="class-budy">
  <p> نظم وقت زياراتك وتابع مواعيد الفعاليات التي حجزتها دون اي تعارض زمني</p>
  <Link to="/profile">
    <button className='card-btn'> عرض المزيد</button>
    </Link>
</div>
</div>
</div>
  
</div>


</div>

<footer className='footer-section'>


 <div className="right-footer">
  <img  className='logo2' src={logo} alt="" />
  <p>منصة ثقافية تسعى لإعادة نبض القراءة للمجتع،تجمع بين عراقة الحرف وحداثة العرض، لتكون جسراً يربط القارئ بعوالم المعرفة في قلب دمشق</p>

</div>

<div className="left-footer">
  <h2>تواصل معنا</h2>
  <p>العنوان:دمشق- مدينة المعارض القديمة</p>
  <p>البريد الإلكتروني</p>
  <a href="mailto:contact@ehyaa.com" className='ehyaa-link'>contact@ehyaa.com</a>


<div className='social-icons'> 
  <div className='social-icon'><FaFacebook/></div>
  <div className='social-icon'><FaInstagram/></div>
  <div className='social-icon'><FaLinkedin/></div>
  <div className='social-icon'><FaWhatsapp/></div>
  </div>


</div>

</footer>


  





</div>

  )
}


export default Home;