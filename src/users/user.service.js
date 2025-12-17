const User = require('./user.entity');
const RegisterUserDTO = require('./dto/register-user.dto');
const LoginUserDTO = require('./dto/login-user.dto');

class UserService {
  constructor(userRepository, bcryptUtil, jwtUtil) {
    this.userRepository = userRepository;
    this.bcryptUtil = bcryptUtil;
    this.jwtUtil = jwtUtil;
  }

  async register(registerData) {
    const dto = new RegisterUserDTO(
      registerData.name,
      registerData.email,
      registerData.password
    );
    dto.validate();

    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new Error('Email já cadastrado');
    }

    const hashedPassword = await this.bcryptUtil.hash(dto.password);

    const user = await this.userRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword
    });

    return {
      message: 'Usuário criado com sucesso',
      user
    };
  }

  async login(loginData) {
    const dto = new LoginUserDTO(loginData.email, loginData.password);
    dto.validate();

    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new Error('Credenciais inválidas');
    }

    const isValidPassword = await this.bcryptUtil.compare(
      dto.password,
      user.password
    );
    
    if (!isValidPassword) {
      throw new Error('Credenciais inválidas');
    }

    const token = this.jwtUtil.generate({
      id: user.id,
      email: user.email
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      accessToken: token,
      user: userWithoutPassword
    };
  }

  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    return user;
  }
}

module.exports = UserService;