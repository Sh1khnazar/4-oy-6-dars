const fs = require('fs')
const path = require('path')

const read_file = file => {
	const data = fs.readFileSync(
		path.join(__dirname, '..', 'data', file),
		'utf-8',
	)
	return data ? JSON.parse(data) : []
}

const write_file = (file, data) => {
	fs.writeFileSync(
		path.join(__dirname, '..', 'data', file),
		JSON.stringify(data, null, 2),
	)
}

module.exports = { read_file, write_file }
