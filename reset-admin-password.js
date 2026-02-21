
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcryptjs = require('bcryptjs');

const prisma = new PrismaClient();

async function resetPassword() {
  try {
    const adminEmail = 'diretoria.medica@grupohospitalcasa.com.br';
    const newPassword = '12345';
    
    console.log('Buscando usuário admin...');
    const user = await prisma.user.findUnique({
      where: { email: adminEmail }
    });
    
    if (!user) {
      console.log('Usuário não encontrado. Criando novo usuário admin...');
      const hashedPassword = await bcryptjs.hash(newPassword, 12);
      
      const newUser = await prisma.user.create({
        data: {
          email: adminEmail,
          name: 'Diretoria Médica',
          password: hashedPassword,
          role: 'ADMIN'
        }
      });
      
      console.log('✅ Novo usuário admin criado com sucesso!');
      console.log('Email:', newUser.email);
      console.log('Role:', newUser.role);
    } else {
      console.log('Usuário encontrado. Atualizando senha...');
      const hashedPassword = await bcryptjs.hash(newPassword, 12);
      
      const updatedUser = await prisma.user.update({
        where: { email: adminEmail },
        data: {
          password: hashedPassword,
          role: 'ADMIN'
        }
      });
      
      console.log('✅ Senha atualizada com sucesso!');
      console.log('Email:', updatedUser.email);
      console.log('Role:', updatedUser.role);
    }
    
    // Verificar se a senha está correta
    const verifyUser = await prisma.user.findUnique({
      where: { email: adminEmail }
    });
    
    const isValid = await bcryptjs.compare(newPassword, verifyUser.password);
    console.log('\n🔍 Verificação da senha:', isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA');
    
  } catch (error) {
    console.error('Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetPassword();
