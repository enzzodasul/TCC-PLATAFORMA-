package goldentiger

import (
	"crypto/rand"
	"math/big"
)

// Symbol IDs:
// 1 = Golden Tiger (Wild)
// 2 = Golden Ingot (Sycee)
// 3 = Jade Pendant
// 4 = Lucky Envelope
// 5 = Firecracker
// 6 = Tangerine
// 7 = Lantern
var Paytable = map[int]float64{
	1: 50.0,
	2: 20.0,
	3: 15.0,
	4: 10.0,
	5: 8.0,
	6: 5.0,
	7: 3.0,
}

// 5 fixed paylines on a 3x3 grid [col][row]
var Paylines = [5][3][2]int{
	{{0, 1}, {1, 1}, {2, 1}}, // Middle row
	{{0, 0}, {1, 0}, {2, 0}}, // Top row
	{{0, 2}, {1, 2}, {2, 2}}, // Bottom row
	{{0, 0}, {1, 1}, {2, 2}}, // Diagonal TL-BR
	{{0, 2}, {1, 1}, {2, 0}}, // Diagonal BL-TR
}

type WinLine struct {
	Line   int     `json:"line"`
	Symbol int     `json:"symbol"`
	Payout float64 `json:"payout"`
}

type SpinResult struct {
	Grid       [3][3]int `json:"grid"`
	WinLines   []WinLine `json:"winLines"`
	Multiplier int       `json:"multiplier"`
	TotalWin   float64   `json:"totalWin"`
}

func cryptoRandInt(max int) (int, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(int64(max)))
	if err != nil {
		return 0, err
	}
	return int(n.Int64()), nil
}

func Spin(bet float64) (*SpinResult, error) {
	var grid [3][3]int
	weights := []int{1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 7}

	for c := 0; c < 3; c++ {
		for r := 0; r < 3; r++ {
			idx, err := cryptoRandInt(len(weights))
			if err != nil {
				return nil, err
			}
			grid[c][r] = weights[idx]
		}
	}

	res := &SpinResult{
		Grid:       grid,
		WinLines:   []WinLine{},
		Multiplier: 1,
	}

	var baseWin float64
	for lineIdx, coords := range Paylines {
		s0 := grid[coords[0][0]][coords[0][1]]
		s1 := grid[coords[1][0]][coords[1][1]]
		s2 := grid[coords[2][0]][coords[2][1]]

		target := s0
		if target == 1 {
			if s1 != 1 {
				target = s1
			} else if s2 != 1 {
				target = s2
			}
		}

		match0 := s0 == target || s0 == 1
		match1 := s1 == target || s1 == 1
		match2 := s2 == target || s2 == 1

		if match0 && match1 && match2 {
			payout := Paytable[target] * (bet / 5.0)
			baseWin += payout
			res.WinLines = append(res.WinLines, WinLine{
				Line:   lineIdx + 1,
				Symbol: target,
				Payout: payout,
			})
		}
	}

	// Full-screen 10x multiplier if all 9 cells match (with Wilds)
	if baseWin > 0 {
		first := grid[0][0]
		allMatch := true
		for c := 0; c < 3 && allMatch; c++ {
			for r := 0; r < 3; r++ {
				if grid[c][r] != first && grid[c][r] != 1 && first != 1 {
					allMatch = false
					break
				}
			}
		}
		if allMatch {
			res.Multiplier = 10
		}
	}

	res.TotalWin = baseWin * float64(res.Multiplier)
	return res, nil
}
