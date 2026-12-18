/**
 * js/data.js
 * Mock Data (JSON) khởi tạo ban đầu cho website CookBook.
 * Khi tích hợp Backend/Database thực tế, dữ liệu này sẽ được thay thế bằng API response.
 */

window.CookBookData = {
  // Danh mục món ăn mặc định
  categories: [
    { id: "cat_1", name: "Món Chính", icon: "🍲", description: "Các món mặn đậm đà cho bữa cơm gia đình" },
    { id: "cat_2", name: "Ăn Sáng", icon: "🥐", description: "Bữa sáng nhanh gọn, đầy đủ năng lượng" },
    { id: "cat_3", name: "Khai Vị & Salad", icon: "🥗", description: "Món nhẹ thanh mát, kích thích vị giác" },
    { id: "cat_4", name: "Tráng Miệng", icon: "🍰", description: "Bánh ngọt, chè và các món tráng miệng" },
    { id: "cat_5", name: "Đồ Uống", icon: "🧋", description: "Trà trái cây, sinh tố và thức uống giải nhiệt" },
    { id: "cat_6", name: "Món Chay", icon: "🥬", description: "Thanh đạm, tốt cho sức khỏe" }
  ],

  // Tài khoản mẫu (Mật khẩu lưu dạng plain text chỉ dùng cho Mock Demo)
  users: [
    {
      id: "user_admin",
      name: "Chef Minh Anh (Admin)",
      email: "admin@cookbook.vn",
      password: "admin123",
      role: "admin",
      status: "active",
      avatar: "https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=200&q=80",
      bio: "Quản trị viên và người sáng lập cộng đồng CookBook.",
      favorites: ["rec_1", "rec_4", "rec_7"],
      createdAt: "2026-01-05T08:00:00Z"
    },
    {
      id: "user_1",
      name: "Lan Phương",
      email: "lanphuong@gmail.com",
      password: "123456",
      role: "user",
      status: "active",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      bio: "Yêu thích nấu các món ăn Việt truyền thống và làm bánh cuối tuần.",
      favorites: ["rec_1", "rec_2", "rec_5"],
      createdAt: "2026-02-12T10:30:00Z"
    },
    {
      id: "user_2",
      name: "Hoàng Nam",
      email: "hoangnam@gmail.com",
      password: "123456",
      role: "user",
      status: "active",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      bio: "Đam mê ẩm thực healthy và các món chế biến nhanh dưới 20 phút.",
      favorites: ["rec_3", "rec_6"],
      createdAt: "2026-03-01T14:15:00Z"
    },
    {
      id: "user_3",
      name: "Thảo Vy",
      email: "thaovy@gmail.com",
      password: "123456",
      role: "user",
      status: "locked",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80",
      bio: "Thích khám phá đồ uống và món tráng miệng.",
      favorites: [],
      createdAt: "2026-03-10T09:00:00Z"
    }
  ],

  // 10 Công thức mẫu (9 đã duyệt + 1 chờ duyệt để test Admin)
  recipes: [
    {
      id: "rec_1",
      title: "Phở Bò Tái Nạm Truyền Thống",
      categoryId: "cat_1",
      cookTime: 45,
      servings: 4,
      difficulty: "Khó",
      image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
      description: "Nước dùng thanh ngọt từ xương ống ninh cùng thảo mộc thơm lừng, ăn kèm thịt bò tái mềm và bánh phở dai ngon.",
      ingredients: [
        "1 kg xương ống bò",
        "500g thịt thăn bò (thái mỏng)",
        "400g nạm bò",
        "1 kg bánh phở tươi",
        "2 củ hành tây, 1 nhánh gừng nướng",
        "Gia vị nấu phở: quế, hồi, thảo quả, hạt mùi",
        "Hành lá, rau mùi, chanh, ớt tươi"
      ],
      steps: [
        "Rửa sạch xương ống bò, chần qua nước sôi 5 phút với gừng để khử mùi hôi, sau đó rửa lại nước lạnh.",
        "Nướng thơm hành tây, gừng và rang sơ quế, hồi, thảo quả, hạt mùi rồi cho vào túi lọc.",
        "Hầm xương với 3 lít nước ở lửa nhỏ trong 2–3 tiếng, thường xuyên hớt bọt để nước dùng trong.",
        "Cho nạm bò và túi thảo mộc vào nồi nước dùng ninh thêm 45 phút, nêm nước mắm, muối, đường phèn vừa ăn.",
        "Trụng bánh phở qua nước sôi, xếp ra tô cùng thịt nạm thái lát, thịt bò tái, hành lá và chan nước dùng nóng hổi."
      ],
      authorId: "user_admin",
      authorName: "Chef Minh Anh (Admin)",
      status: "approved",
      featured: true,
      views: 1540,
      likesCount: 128,
      createdAt: "2026-03-01T08:00:00Z"
    },
    {
      id: "rec_2",
      title: "Bánh Mì Trứng Ốp La Bơ Tỏi",
      categoryId: "cat_2",
      cookTime: 10,
      servings: 2,
      difficulty: "Dễ",
      image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
      description: "Bữa sáng siêu nhanh chỉ 10 phút với bánh mì giòn rụm phết bơ tỏi thơm béo và trứng ốp la lòng đào.",
      ingredients: [
        "2 ổ bánh mì giòn (hoặc 4 lát bánh mì sandwich dày)",
        "2 quả trứng gà ta",
        "20g bơ lạt để mềm",
        "2 tép tỏi băm nhuyễn",
        "1 ít ngò rí thái nhỏ, muối tiêu, tương ớt"
      ],
      steps: [
        "Trộn đều bơ lạt mềm với tỏi băm, chút muối và ngò rí thái nhỏ.",
        "Phết hỗn hợp bơ tỏi lên mặt bánh mì, đem áp chảo hoặc nướng 3 phút ở 180°C đến khi vàng giòn.",
        "Đun nóng chảo chống dính với chút dầu, đập trứng vào chiên lửa vừa đến khi lòng trắng chín, lòng đỏ còn dẻo.",
        "Đặt trứng lên bánh mì nướng, rắc thêm tiêu xay và thưởng thức ngay khi còn nóng."
      ],
      authorId: "user_1",
      authorName: "Lan Phương",
      status: "approved",
      featured: true,
      views: 980,
      likesCount: 95,
      createdAt: "2026-03-05T07:30:00Z"
    },
    {
      id: "rec_3",
      title: "Salad Ức Gà Áp Chảo Sốt Mè Rang",
      categoryId: "cat_3",
      cookTime: 20,
      servings: 2,
      difficulty: "Dễ",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      description: "Món salad healthy ít calo nhưng giàu đạm, ức gà mềm mọng kết hợp rau củ tươi mát và sốt mè rang béo ngậy.",
      ingredients: [
        "250g ức gà phi lê",
        "100g xà lách Romaine & rau mầm",
        "10 quả cà chua bi, 1/2 quả bơ",
        "1/2 củ hành tây tím thái mỏng",
        "3 thìa canh sốt mè rang",
        "1 thìa dầu oliu, muối, tiêu, bột tỏi"
      ],
      steps: [
        "Ướp ức gà với dầu oliu, muối, tiêu và bột tỏi trong 10 phút cho thấm vị.",
        "Làm nóng chảo, áp chảo ức gà mỗi mặt khoảng 4–5 phút đến khi chín vàng đều, để nghỉ 3 phút rồi thái lát.",
        "Rửa sạch các loại rau, để ráo nước. Cà chua bi cắt đôi, bơ cắt miếng vừa ăn.",
        "Xếp rau củ và ức gà ra đĩa, rưới đều sốt mè rang lên trên và trộn nhẹ trước khi dùng."
      ],
      authorId: "user_2",
      authorName: "Hoàng Nam",
      status: "approved",
      featured: false,
      views: 1120,
      likesCount: 110,
      createdAt: "2026-03-08T11:20:00Z"
    },
    {
      id: "rec_4",
      title: "Bánh Tiramisu Matcha Mềm Mịn",
      categoryId: "cat_4",
      cookTime: 35,
      servings: 6,
      difficulty: "Trung bình",
      image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80",
      description: "Sự kết hợp tinh tế giữa kem phô mai Mascarpone béo nhẹ, bánh Ladyfinger thơm lừng và vị trà xanh Matcha thanh mát.",
      ingredients: [
        "250g phô mai Mascarpone",
        "200ml whipping cream lạnh",
        "60g đường bột",
        "15g bột Matcha Nhật nguyên chất",
        "1 gói bánh sampa (Ladyfingers)",
        "120ml sữa tươi không đường"
      ],
      steps: [
        "Hòa tan 10g bột Matcha với 120ml sữa tươi ấm để làm nước nhúng bánh.",
        "Đánh bông whipping cream với đường bột đến khi tạo chóp mềm.",
        "Đánh nhẹ Mascarpone cho mịn rồi trộn nhẹ nhàng (fold) với phần kem tươi đã đánh.",
        "Nhúng nhanh bánh sampa qua sữa Matcha rồi xếp lớp dưới đáy hộp, phủ một lớp kem lên trên. Lặp lại 2 lớp.",
        "Bọc kín, để ngăn mát tủ lạnh ít nhất 4 tiếng. Rắc phần bột Matcha còn lại lên mặt bánh trước khi thưởng thức."
      ],
      authorId: "user_1",
      authorName: "Lan Phương",
      status: "approved",
      featured: true,
      views: 1340,
      likesCount: 142,
      createdAt: "2026-03-11T15:45:00Z"
    },
    {
      id: "rec_5",
      title: "Cơm Tấm Sườn Nướng Mật Ong",
      categoryId: "cat_1",
      cookTime: 40,
      servings: 3,
      difficulty: "Trung bình",
      image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
      description: "Miếng sườn cốt lết ướp mật ong, sả, ngũ vị hương nướng xém cạnh thơm phức, ăn cùng cơm tấm dẻo và nước mắm chua ngọt.",
      ingredients: [
        "500g sườn cốt lết heo",
        "2 chén gạo tấm",
        "2 thìa mật ong, 2 thìa nước mắm, 1 thìa dầu hào",
        "2 cây sả băm, 3 tép tỏi băm, 1 củ hành tím băm",
        "Đồ chua (cà rốt, củ cải), dưa leo, mỡ hành"
      ],
      steps: [
        "Dùng búa dần nhẹ miếng sườn cho mềm. Trộn đều sườn với mật ong, nước mắm, dầu hào, sả, hành tỏi băm, ướp ít nhất 1 tiếng.",
        "Vo sạch gạo tấm, nấu chín vừa nước để hạt cơm tơi dẻo.",
        "Nướng sườn bằng nồi chiên không dầu ở 180°C trong 15–18 phút (trở mặt giữa giờ và phết thêm nước ướp).",
        "Làm mỡ hành bằng cách đun nóng dầu ăn rồi đổ vào chén hành lá cắt nhỏ.",
        "Xới cơm ra đĩa, xếp sườn nướng, đồ chua, dưa leo, rưới mỡ hành và dùng kèm nước mắm tỏi ớt."
      ],
      authorId: "user_admin",
      authorName: "Chef Minh Anh (Admin)",
      status: "approved",
      featured: false,
      views: 1620,
      likesCount: 156,
      createdAt: "2026-03-14T12:00:00Z"
    },
    {
      id: "rec_6",
      title: "Trà Đào Cam Sả Giải Nhiệt",
      categoryId: "cat_5",
      cookTime: 12,
      servings: 2,
      difficulty: "Dễ",
      image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80",
      description: "Thức uống quốc dân mát lạnh với hương trà đen dịu nhẹ, vị ngọt thanh từ đào ngâm, cam vàng và sả thơm.",
      ingredients: [
        "2 túi lọc trà đen hoặc trà đào",
        "2 cây sả tươi đập dập",
        "1 quả cam vàng (vắt lấy nửa quả, nửa quả cắt lát)",
        "4–6 miếng đào hộp + 40ml nước siro đào",
        "30ml nước đường, đá viên"
      ],
      steps: [
        "Đun sôi 250ml nước với sả đập dập trong 3 phút để lấy hương thơm, sau đó tắt bếp.",
        "Cho túi trà vào ngâm trong nước sả nóng khoảng 4 phút rồi vớt bỏ túi trà, để nguội.",
        "Cho trà sả, nước cốt cam, siro đào, nước đường vào bình lắc cùng đá viên, lắc đều 10 giây.",
        "Rót ra ly, trang trí thêm lát cam vàng, miếng đào ngâm và nhánh sả."
      ],
      authorId: "user_2",
      authorName: "Hoàng Nam",
      status: "approved",
      featured: true,
      views: 890,
      likesCount: 84,
      createdAt: "2026-03-16T14:10:00Z"
    },
    {
      id: "rec_7",
      title: "Đậu Hũ Non Sốt Nấm Đông Cô Chay",
      categoryId: "cat_6",
      cookTime: 20,
      servings: 3,
      difficulty: "Dễ",
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
      description: "Món chay thanh đạm mà đưa cơm vô cùng với đậu hũ non mềm tan quyện cùng nước sốt nấm đông cô sánh bóng.",
      ingredients: [
        "2 hộp đậu hũ non",
        "100g nấm đông cô tươi (hoặc nấm hương)",
        "1/2 củ cà rốt tỉa hoa, 50g đậu Hà Lan",
        "2 thìa nước tương, 1 thìa dầu hào chay, 1 thìa bột năng",
        "1 nhánh hành boa-rô băm nhỏ, dầu mè"
      ],
      steps: [
        "Cắt đậu hũ non thành khoanh vừa ăn, hấp nóng sơ 5 phút rồi xếp ra đĩa sâu lòng.",
        "Nấm đông cô rửa sạch cắt lát, cà rốt thái lát mỏng, đậu Hà Lan tước xơ.",
        "Phi thơm hành boa-rô, cho nấm và cà rốt vào xào chín, thêm 150ml nước lọc, nước tương và dầu hào chay.",
        "Hòa tan bột năng với chút nước, đổ từ từ vào chảo sốt đến khi sánh lại, thêm vài giọt dầu mè.",
        "Chan hỗn hợp sốt nấm nóng hổi lên đĩa đậu hũ non và dùng ngay với cơm trắng."
      ],
      authorId: "user_1",
      authorName: "Lan Phương",
      status: "approved",
      featured: false,
      views: 640,
      likesCount: 62,
      createdAt: "2026-03-18T09:40:00Z"
    },
    {
      id: "rec_8",
      title: "Mì Ý Sốt Kem Nấm Bacon",
      categoryId: "cat_1",
      cookTime: 25,
      servings: 2,
      difficulty: "Trung bình",
      image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80",
      description: "Sợi mì Spaghetti dai vừa tới phủ lớp sốt kem béo ngậy, kết hợp thịt xông khói giòn mặn và nấm mỡ thơm ngọt.",
      ingredients: [
        "200g mì Spaghetti",
        "100g thịt xông khói (bacon) cắt miếng",
        "100g nấm mỡ thái lát",
        "150ml kem tươi (whipping cream)",
        "30g phô mai Parmesan bào",
        "2 tép tỏi băm, muối, tiêu đen, lá mùi tây"
      ],
      steps: [
        "Luộc mì Ý trong nước sôi có pha chút muối khoảng 8–9 phút cho đạt độ chín al dente, giữ lại 1 ít nước luộc mì.",
        "Áp chảo thịt xông khói trên lửa vừa cho ra mỡ và vàng giòn, vớt ra để riêng.",
        "Dùng chảo đó phi thơm tỏi, cho nấm mỡ vào xào chín rồi đổ kem tươi và 2 thìa nước luộc mì vào đun sôi lăn tăn.",
        "Cho mì Ý và phô mai Parmesan vào đảo đều cho sốt bám quyện sợi mì, nêm tiêu đen vừa ăn.",
        "Bày ra đĩa, rắc thịt xông khói giòn và lá mùi tây lên trên."
      ],
      authorId: "user_2",
      authorName: "Hoàng Nam",
      status: "approved",
      featured: false,
      views: 1050,
      likesCount: 91,
      createdAt: "2026-03-20T17:00:00Z"
    },
    {
      id: "rec_9",
      title: "Sinh Tố Bơ Sữa Dừa Béo Ngậy",
      categoryId: "cat_5",
      cookTime: 8,
      servings: 2,
      difficulty: "Dễ",
      image: "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=800&q=80",
      description: "Ly sinh tố sánh mịn, thơm bùi vị bơ sáp chín hòa quyện cùng nước cốt dừa và sữa đặc ngọt dịu.",
      ingredients: [
        "1 quả bơ sáp chín lớn",
        "100ml sữa tươi không đường",
        "40ml nước cốt dừa",
        "30ml sữa đặc có đường",
        "1 chén đá bào nhỏ"
      ],
      steps: [
        "Bổ đôi quả bơ, bỏ hạt, dùng muỗng nạo lấy phần thịt bơ.",
        "Cho thịt bơ, sữa tươi, nước cốt dừa, sữa đặc và đá bào vào máy xay sinh tố.",
        "Xay ở tốc độ cao khoảng 45 giây đến khi hỗn hợp sánh mịn hoàn toàn.",
        "Rót ra ly thủy tinh, có thể rắc thêm chút dừa khô giòn lên trên để tăng hương vị."
      ],
      authorId: "user_1",
      authorName: "Lan Phương",
      status: "approved",
      featured: false,
      views: 720,
      likesCount: 73,
      createdAt: "2026-03-22T10:15:00Z"
    },
    {
      id: "rec_10",
      title: "Gỏi Cuốn Tôm Thịt Nước Chấm Tương Đậu",
      categoryId: "cat_3",
      cookTime: 25,
      servings: 4,
      difficulty: "Trung bình",
      image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
      description: "Món cuốn thanh mát ít dầu mỡ với tôm tươi đỏ au, thịt ba chỉ luộc mềm, bún tươi và rau sống chấm tương đậu phộng.",
      ingredients: [
        "300g tôm sú tươi",
        "300g thịt ba chỉ heo",
        "1 xấp bánh tráng mỏng, 200g bún tươi",
        "Xà lách, rau thơm, hẹ, dưa leo",
        "3 thìa tương đen, 2 thìa bơ đậu phộng, tỏi phi, đậu phộng rang"
      ],
      steps: [
        "Luộc chín thịt ba chỉ với chút muối, vớt ra ngâm nước lạnh cho trắng giòn rồi thái lát mỏng.",
        "Tôm luộc chín, bóc vỏ, chẻ đôi theo chiều dọc.",
        "Làm thấm ướt nhẹ bánh tráng, xếp xà lách, rau thơm, bún, thịt luộc lên trước, đặt tôm và nhánh hẹ ở mép ngoài rồi cuộn chặt tay.",
        "Pha nước chấm: phi thơm tỏi, cho tương đen, bơ đậu phộng và 50ml nước lọc vào khuấy sệt, rắc đậu phộng rang giã dập."
      ],
      authorId: "user_2",
      authorName: "Hoàng Nam",
      status: "pending", // Món này ở trạng thái chờ duyệt để Admin kiểm tra và duyệt
      featured: false,
      views: 45,
      likesCount: 0,
      createdAt: "2026-03-25T16:20:00Z"
    }
  ],

  // Bình luận & Đánh giá mẫu
  comments: [
    {
      id: "cmt_1",
      recipeId: "rec_1",
      userId: "user_1",
      userName: "Lan Phương",
      userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      content: "Công thức cực kỳ chuẩn vị! Nước dùng trong và thơm mùi thảo mộc lắm, cả nhà mình ai cũng khen.",
      createdAt: "2026-03-10T10:00:00Z"
    },
    {
      id: "cmt_2",
      recipeId: "rec_1",
      userId: "user_2",
      userName: "Hoàng Nam",
      userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      content: "Lần đầu tự nấu phở bò tại nhà mà thành công mỹ mãn nhờ hướng dẫn chi tiết từng bước.",
      createdAt: "2026-03-12T18:30:00Z"
    },
    {
      id: "cmt_3",
      recipeId: "rec_2",
      userId: "user_2",
      userName: "Hoàng Nam",
      userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 4,
      content: "Làm buổi sáng rất nhanh, bơ tỏi thơm nức mũi luôn.",
      createdAt: "2026-03-13T07:45:00Z"
    },
    {
      id: "cmt_4",
      recipeId: "rec_4",
      userId: "user_admin",
      userName: "Chef Minh Anh (Admin)",
      userAvatar: "https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      content: "Tỷ lệ kem và bánh rất hài hòa, vị Matcha không bị đắng gắt. Rất đáng thử!",
      createdAt: "2026-03-15T20:10:00Z"
    },
    {
      id: "cmt_5",
      recipeId: "rec_5",
      userId: "user_1",
      userName: "Lan Phương",
      userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      content: "Ướp mật ong giúp miếng sườn mềm và lên màu đẹp mắt hơn hẳn.",
      createdAt: "2026-03-19T12:20:00Z"
    }
  ]
};
