require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcryptjs = require('bcryptjs');

const prisma = new PrismaClient();

async function checkUser() {
  try {
    const adminEmail = 'diretoria.medica@grupohospitalcasa.com.br';
    const testPassword = '12345';
    
    console.log('🔍 Verificando usuário no banco de dados...\n');
    
    const user = await prisma.user.findUnique({
      where: { email: adminEmail }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado no banco de dados!');
      return;
    }
    
    console.log('✅ Usuário encontrado!');
    console.log('📧 Email:', user.email);
    console.log('👤 Nome:', user.name);
    console.log('🔑 Role:', user.role);
    console.log('📅 Criado em:', user.createdAt);
    console.log('🔐 Hash da senha:', user.password.substring(0, 20) + '...');
    
    // Testar a senha
    console.log('\n🔐 Testando a senha "12345"...');
    const isValid = await bcryptjs.compare(testPassword, user.password);
    
    if (isValid) {
      console.log('✅ Senha está CORRETA! O login deveria funcionar.\n');
    } else {
      console.log('❌ Senha está INCORRETA!\n');
    }
    
    // Listar todos os usuários
    console.log('📋 Lista de todos os usuários:');
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true
      }
    });
    
    console.table(allUsers);
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
