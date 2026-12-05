const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_secret_key_for_auth_admin_suite_12345';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

const app = require('../app');
const User = require('../models/User');
const Subject = require('../models/Subject');
const { ROLES, USER_STATUS, SUBJECT_STATUS } = require('../constants/roles');

describe('TV1 Auth, RBAC, Users & Subjects API', () => {
  let mongoServer;
  let adminToken;
  let lecturerToken;
  let studentToken;
  let adminUser;
  let studentUser;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Subject.deleteMany({})]);

    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@test.vn',
      password: 'Password123!',
      role: ROLES.ADMIN,
    });

    await User.create({
      name: 'Lecturer User',
      email: 'lecturer@test.vn',
      password: 'Password123!',
      role: ROLES.LECTURER,
    });

    studentUser = await User.create({
      name: 'Student User',
      email: 'student@test.vn',
      password: 'Password123!',
      role: ROLES.STUDENT,
    });

    const [adminRes, lecturerRes, studentRes] = await Promise.all([
      request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@test.vn', password: 'Password123!' }),
      request(app)
        .post('/api/auth/login')
        .send({ email: 'lecturer@test.vn', password: 'Password123!' }),
      request(app)
        .post('/api/auth/login')
        .send({ email: 'student@test.vn', password: 'Password123!' }),
    ]);

    adminToken = adminRes.body.data.token;
    lecturerToken = lecturerRes.body.data.token;
    studentToken = studentRes.body.data.token;
  });

  it('T01/A02: Register succeeds with 201, defaults to Student, hides password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Nguyễn Văn Mới',
      email: 'newstudent@test.vn',
      password: 'Password123!',
      role: 'Admin',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, ROLES.STUDENT);
    assert.equal(res.body.data.user.password, undefined);
  });

  it('T04/A02: Duplicate email or invalid payload returns 400', async () => {
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Duplicate',
      email: 'student@test.vn',
      password: 'Password123!',
    });
    assert.equal(dupRes.status, 400);
    assert.equal(dupRes.body.success, false);

    const invalidRes = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'bad-email',
      password: '123',
    });
    assert.equal(invalidRes.status, 400);
    assert.ok(invalidRes.body.errors.name);
    assert.ok(invalidRes.body.errors.email);
    assert.ok(invalidRes.body.errors.password);
  });

  it('T02/A03: Wrong password returns 401; missing or bad token returns 401', async () => {
    const wrongPw = await request(app).post('/api/auth/login').send({
      email: 'student@test.vn',
      password: 'WrongPassword',
    });
    assert.equal(wrongPw.status, 401);

    const noToken = await request(app).get('/api/auth/me');
    assert.equal(noToken.status, 401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badToken.status, 401);
  });

  it('T03/A05: Student or Lecturer calling Admin routes receives 403', async () => {
    const studentCall = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(studentCall.status, 403);

    const lecturerCreateSubject = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${lecturerToken}`)
      .send({ name: 'Môn học mới' });
    assert.equal(lecturerCreateSubject.status, 403);
  });

  it('A09: Admin manages accounts (list, filter, lock/unlock, prevent self-lock)', async () => {
    const listRes = await request(app)
      .get('/api/users?role=Student&search=Student')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.items.length, 1);
    assert.equal(listRes.body.data.summary.totalUsers, 3);

    const lockRes = await request(app)
      .patch(`/api/users/${studentUser._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: USER_STATUS.LOCKED });
    assert.equal(lockRes.status, 200);
    assert.equal(lockRes.body.data.user.status, USER_STATUS.LOCKED);

    const lockedLogin = await request(app).post('/api/auth/login').send({
      email: 'student@test.vn',
      password: 'Password123!',
    });
    assert.equal(lockedLogin.status, 403);

    const selfLock = await request(app)
      .patch(`/api/users/${adminUser._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: USER_STATUS.LOCKED });
    assert.equal(selfLock.status, 400);
  });

  it('T05/A10: Admin CRUD subjects, Lecturer can read, block delete when referenced', async () => {
    const createRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'INT1001',
        name: 'Lập trình Web',
        description: 'Môn học nền tảng web',
        status: SUBJECT_STATUS.ACTIVE,
      });
    assert.equal(createRes.status, 201);
    const subjectId = createRes.body.data.subject._id;

    const lecturerList = await request(app)
      .get('/api/subjects?search=Web')
      .set('Authorization', `Bearer ${lecturerToken}`);
    assert.equal(lecturerList.status, 200);
    assert.equal(lecturerList.body.data.items.length, 1);

    const updateRes = await request(app)
      .put(`/api/subjects/${subjectId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Lập trình Web nâng cao',
        status: SUBJECT_STATUS.INACTIVE,
      });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.subject.status, SUBJECT_STATUS.INACTIVE);

    await mongoose.connection.db.collection('questions').insertOne({
      subjectId: new mongoose.Types.ObjectId(subjectId),
      content: 'Demo question',
    });

    const blockedDelete = await request(app)
      .delete(`/api/subjects/${subjectId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(blockedDelete.status, 400);

    await mongoose.connection.db.collection('questions').deleteMany({});
    const deleteRes = await request(app)
      .delete(`/api/subjects/${subjectId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(deleteRes.status, 200);
  });
});
