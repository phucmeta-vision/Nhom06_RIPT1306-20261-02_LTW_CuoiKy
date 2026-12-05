import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const NotFoundPage = () => {
  return (
    <section className="status-page">
      <div className="card status-card">
        <p className="status-code">404</p>
        <h1>Không tìm thấy trang</h1>
        <p className="status-desc">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
        </p>
        <Link to="/">
          <Button variant="primary">Quay về trang chủ</Button>
        </Link>
      </div>
    </section>
  );
};

export default NotFoundPage;
