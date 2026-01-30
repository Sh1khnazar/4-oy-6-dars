const http = require('http')
const { v4: uuid } = require('uuid')
const bcrypt = require('bcrypt')
const { read_file, write_file } = require('./utils/fs')

const server = http.createServer((req, res) => {
	res.setHeader('Content-Type', 'application/json')

	//  REGISTER

	if (req.method === 'POST' && req.url === '/register') {
		let body = ''
		req.on('data', c => (body += c))
		req.on('end', async () => {
			const { name, gmail, password } = JSON.parse(body)

			if (!name || !gmail || !password) {
				res.statusCode = 400
				return res.end(JSON.stringify({ message: 'Maʼlumot yetarli emas' }))
			}

			const employees = read_file('employees.json')

			if (employees.find(e => e.gmail === gmail)) {
				res.statusCode = 400
				return res.end(
					JSON.stringify({ message: 'Bu gmail allaqachon mavjud' }),
				)
			}

			const hashedPassword = await bcrypt.hash(password, 10)

			employees.push({
				id: uuid(),
				name,
				gmail,
				password: hashedPassword,
			})

			write_file('employees.json', employees)

			res.end(JSON.stringify({ message: 'Ro‘yxatdan o‘tdi' }))
		})
		return
	}

	//  LOGIN

	if (req.method === 'POST' && req.url === '/login') {
		let body = ''
		req.on('data', c => (body += c))
		req.on('end', async () => {
			const { gmail, password } = JSON.parse(body)
			const employees = read_file('employees.json')

			const user = employees.find(e => e.gmail === gmail)
			if (!user) {
				res.statusCode = 401
				return res.end(JSON.stringify({ message: 'Gmail yoki parol xato' }))
			}

			const isMatch = await bcrypt.compare(password, user.password)
			if (!isMatch) {
				res.statusCode = 401
				return res.end(JSON.stringify({ message: 'Gmail yoki parol xato' }))
			}

			res.end(
				JSON.stringify({
					message: 'Login muvaffaqiyatli',
					user: { id: user.id, name: user.name, gmail: user.gmail },
				}),
			)
		})
		return
	}

	// MEDICINES

	// GET ALL

	if (req.method === 'GET' && req.url === '/medicines') {
		const medicines = read_file('medicines.json')
		return res.end(JSON.stringify(medicines))
	}

	// GET ONE

	if (req.method === 'GET' && req.url.startsWith('/medicines/')) {
		const id = req.url.split('/')[2]
		const medicines = read_file('medicines.json')

		const med = medicines.find(m => m.id === id)
		if (!med) {
			res.statusCode = 404
			return res.end(JSON.stringify({ message: 'Dori topilmadi' }))
		}

		return res.end(JSON.stringify(med))
	}

	// CREATE

	if (req.method === 'POST' && req.url === '/medicines') {
		let body = ''
		req.on('data', c => (body += c))
		req.on('end', () => {
			const { name, price, quantity, expire_date } = JSON.parse(body)

			if (!name || !price) {
				res.statusCode = 400
				return res.end(JSON.stringify({ message: 'Name va price majburiy' }))
			}

			const medicines = read_file('medicines.json')

			const newMed = {
				id: uuid(),
				name,
				price,
				quantity,
				expire_date,
			}

			medicines.push(newMed)
			write_file('medicines.json', medicines)

			res.statusCode = 201
			res.end(JSON.stringify(newMed))
		})
		return
	}

	// UPDATE

	if (req.method === 'PUT' && req.url.startsWith('/medicines/')) {
		const id = req.url.split('/')[2]
		let body = ''
		req.on('data', c => (body += c))
		req.on('end', () => {
			const medicines = read_file('medicines.json')
			const index = medicines.findIndex(m => m.id === id)

			if (index === -1) {
				res.statusCode = 404
				return res.end(JSON.stringify({ message: 'Dori topilmadi' }))
			}

			const data = JSON.parse(body)
			medicines[index] = { ...medicines[index], ...data }

			write_file('medicines.json', medicines)
			res.end(JSON.stringify(medicines[index]))
		})
		return
	}

	// DELETE

	if (req.method === 'DELETE' && req.url.startsWith('/medicines/')) {
		const id = req.url.split('/')[2]
		const medicines = read_file('medicines.json')

		const filtered = medicines.filter(m => m.id !== id)
		if (filtered.length === medicines.length) {
			res.statusCode = 404
			return res.end(JSON.stringify({ message: 'Dori topilmadi' }))
		}

		write_file('medicines.json', filtered)
		res.end(JSON.stringify({ message: 'Dori o‘chirildi' }))
		return
	}

	//  404
	res.statusCode = 404
	res.end(JSON.stringify({ message: 'Route topilmadi' }))
})

server.listen(3000, '0.0.0.0', () => {
	console.log('Dorixona server ishga tushdi (3000)')
})
