import { useMemo, useState } from 'react'
import './App.css'

const initialDefects = [
	{
		id: 'DEF-001',
		title: 'Login button not visible on mobile',
		priority: 'High',
		status: 'Open',
		assignee: 'Asha',
	},
	{
		id: 'DEF-002',
		title: 'Incorrect total on checkout',
		priority: 'Critical',
		status: 'In Progress',
		assignee: 'Ravi',
	},
	{
		id: 'DEF-003',
		title: 'Profile image upload fails',
		priority: 'Medium',
		status: 'Resolved',
		assignee: 'Maya',
	},
]

function App() {
	const [defects, setDefects] = useState(initialDefects)
	const [search, setSearch] = useState('')
	const [status, setStatus] = useState('All')
	const [title, setTitle] = useState('')
	const [priority, setPriority] = useState('Medium')
	const [assignee, setAssignee] = useState('')
	const [notice, setNotice] = useState('')

	const filteredDefects = useMemo(() => {
		return defects.filter((defect) => {
			const matchesSearch = `${defect.id} ${defect.title}`
				.toLowerCase()
				.includes(search.toLowerCase())
			const matchesStatus =
				status === 'All' || defect.status === status
			return matchesSearch && matchesStatus
		})
	}, [defects, search, status])

	function createDefect(event) {
		event.preventDefault()
		if (!title.trim() || !assignee.trim()) return

		const nextNumber = defects.length + 1
		setDefects((current) => [
			...current,
			{
				id: `DEF-${String(nextNumber).padStart(3, '0')}`,
				title: title.trim(),
				priority,
				status: 'Open',
				assignee: assignee.trim(),
			},
		])
		setTitle('')
		setAssignee('')
		setPriority('Medium')
		setNotice('Defect created successfully')
	}

	function clearFilters() {
		setSearch('')
		setStatus('All')
	}

	return (
		<main className="app-shell">
			<aside className="sidebar">
				<div className="brand">
					<span className="brand-mark">S</span>
					<span>STLC Pilot</span>
				</div>
				<nav aria-label="Primary navigation">
					<a className="nav-item active" href="#dashboard">
						<span>▦</span> Dashboard
					</a>
					<a className="nav-item" href="#defects">
						<span>⚑</span> Defects
					</a>
					<a className="nav-item" href="#create">
						<span>＋</span> Create Defect
					</a>
				</nav>
			</aside>

			<section className="workspace">
				<header className="topbar">
					<div>
						<p className="eyebrow">Pilot application</p>
						<h1>Defect Management</h1>
					</div>
					<div className="user-chip">
						<span>RJ</span>
						<div>
							<strong>Rajdeep</strong>
							<small>QA Engineer</small>
						</div>
					</div>
				</header>

				<div className="content" id="dashboard">
					<section className="metrics" aria-label="Defect metrics">
						<article>
							<span className="metric-label">Total defects</span>
							<strong>{defects.length}</strong>
							<small>All tracked items</small>
						</article>
						<article>
							<span className="metric-label">Open</span>
							<strong>
								{defects.filter((item) => item.status === 'Open').length}
							</strong>
							<small>Needs triage</small>
						</article>
						<article>
							<span className="metric-label">In progress</span>
							<strong>
								{
									defects.filter(
										(item) => item.status === 'In Progress'
									).length
								}
							</strong>
							<small>Being investigated</small>
						</article>
						<article>
							<span className="metric-label">Resolved</span>
							<strong>
								{defects.filter((item) => item.status === 'Resolved').length}
							</strong>
							<small>Ready for closure</small>
						</article>
					</section>

					<section className="grid" id="defects">
						<div className="panel defects-panel">
							<div className="panel-heading">
								<div>
									<p className="eyebrow">Defect list</p>
									<h2>Recent defects</h2>
								</div>
								<button
									className="secondary-button"
									type="button"
									onClick={clearFilters}
								>
									Clear filters
								</button>
							</div>

							<div className="filters">
								<label>
									<span>Search</span>
									<input
										aria-label="Search defects"
										placeholder="Search ID or title"
										value={search}
										onChange={(event) =>
											setSearch(event.target.value)
										}
									/>
								</label>
								<label>
									<span>Status</span>
									<select
										aria-label="Filter status"
										value={status}
										onChange={(event) =>
											setStatus(event.target.value)
										}
									>
										<option>All</option>
										<option>Open</option>
										<option>In Progress</option>
										<option>Resolved</option>
									</select>
								</label>
							</div>

							<div className="table-wrap">
								<table>
									<thead>
										<tr>
											<th>ID</th>
											<th>Title</th>
											<th>Priority</th>
											<th>Status</th>
											<th>Assignee</th>
										</tr>
									</thead>
									<tbody>
										{filteredDefects.map((defect) => (
											<tr key={defect.id}>
												<td>
													<strong>{defect.id}</strong>
												</td>
												<td>{defect.title}</td>
												<td>
													<span
														className={`badge priority-${defect.priority.toLowerCase()}`}
													>
														{defect.priority}
													</span>
												</td>
												<td>
													<span className="status-dot"></span>
													{defect.status}
												</td>
												<td>{defect.assignee}</td>
											</tr>
										))}
										{filteredDefects.length === 0 && (
											<tr>
												<td
													colSpan="5"
													className="empty"
												>
													No defects match the selected filters.
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>
						</div>

						<div className="panel form-panel" id="create">
							<div className="panel-heading">
								<div>
									<p className="eyebrow">New issue</p>
									<h2>Create defect</h2>
								</div>
							</div>
							{notice && (
								<div className="notice" role="status">
									✓ {notice}
								</div>
							)}
							<form onSubmit={createDefect}>
								<label>
									<span>Defect title</span>
									<input
										aria-label="Defect title"
										required
										value={title}
										onChange={(event) =>
											setTitle(event.target.value)
										}
										placeholder="Describe the issue"
									/>
								</label>
								<label>
									<span>Priority</span>
									<select
										aria-label="Defect priority"
										value={priority}
										onChange={(event) =>
											setPriority(event.target.value)
										}
									>
										<option>Low</option>
										<option>Medium</option>
										<option>High</option>
										<option>Critical</option>
									</select>
								</label>
								<label>
									<span>Assignee</span>
									<input
										aria-label="Defect assignee"
										required
										value={assignee}
										onChange={(event) =>
											setAssignee(event.target.value)
										}
										placeholder="Team member name"
									/>
								</label>
								<button
									className="primary-button"
									type="submit"
								>
									Create defect
								</button>
							</form>
						</div>
					</section>
				</div>
			</section>
		</main>
	)
}

export default App
