import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const UnauthorizedPage = () => {
  return (
    <section className="status-page">
      <div className="card status-card">
        <p className="status-code">403</p>
        <h1>Không có quyền truy cập</h1>
        <p className="status-desc">
          Tài khoản của bạn không có quyền truy cập vào chức năng này.
        </p>
        <Link to="/">
          <Button variant="primary">Quay về trang chính</Button>
        </Link>
      </div>
    </section>
  );
};

export default UnauthorizedPage;
